import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { keepWebSocketOpen, openWebSocket } from "./webSocket";

const SOCKET_URL = "ws://api.test/ws/notifications/";
const NORMAL_CLOSE = 1000;
const NOT_LOGGED_IN_CLOSE = 4401;
const DROPPED_CLOSE = 1006;
const FIRST_PAUSE_MS = 1000;
const SECOND_PAUSE_MS = 2000;
const THIRD_PAUSE_MS = 4000;
const LONG_AFTER_MS = 60_000;

class FakeSocket extends EventTarget {
  close = vi.fn();

  receive(data: unknown) {
    this.dispatchEvent(new MessageEvent("message", { data }));
  }

  closeFromServer(code: number) {
    this.dispatchEvent(Object.assign(new Event("close"), { code }));
  }

  open() {
    this.dispatchEvent(new Event("open"));
  }
}

function openFakeSocket() {
  const socket = new FakeSocket();
  const createSocket = vi.fn(() => socket);
  const listeners = { onOpen: vi.fn(), onMessage: vi.fn(), onClose: vi.fn() };
  const openSocket = openWebSocket(SOCKET_URL, listeners, createSocket);
  return { socket, createSocket, listeners, openSocket };
}

describe("openWebSocket", () => {
  it("connects to the given address", () => {
    const { createSocket } = openFakeSocket();

    expect(createSocket).toHaveBeenCalledWith(SOCKET_URL);
  });

  it("says when the socket is open", () => {
    const { socket, listeners } = openFakeSocket();

    socket.open();

    expect(listeners.onOpen).toHaveBeenCalledOnce();
  });

  it("hands on each text message", () => {
    const { socket, listeners } = openFakeSocket();

    socket.receive('{"type":"friend.online","friend_id":7}');

    expect(listeners.onMessage).toHaveBeenCalledWith('{"type":"friend.online","friend_id":7}');
  });

  it("ignores binary messages", () => {
    const { socket, listeners } = openFakeSocket();

    socket.receive(new ArrayBuffer(4));

    expect(listeners.onMessage).not.toHaveBeenCalled();
  });

  it("tells the close code when the server closes the socket", () => {
    const { socket, listeners } = openFakeSocket();

    socket.closeFromServer(NOT_LOGGED_IN_CLOSE);

    expect(listeners.onClose).toHaveBeenCalledWith(NOT_LOGGED_IN_CLOSE);
  });

  it("closes the socket normally when we are done with it", () => {
    const { socket, openSocket } = openFakeSocket();

    openSocket.close();

    expect(socket.close).toHaveBeenCalledWith(NORMAL_CLOSE);
  });

  it("stays silent after we closed it", () => {
    const { socket, listeners, openSocket } = openFakeSocket();

    openSocket.close();
    socket.receive('{"type":"friend.online","friend_id":7}');
    socket.closeFromServer(NORMAL_CLOSE);

    expect(listeners.onMessage).not.toHaveBeenCalled();
    expect(listeners.onClose).not.toHaveBeenCalled();
  });
});

function keepFakeSocketOpen() {
  const sockets: FakeSocket[] = [];
  const createSocket = () => {
    const socket = new FakeSocket();
    sockets.push(socket);
    return socket;
  };
  const listeners = {
    onConnect: vi.fn(),
    onMessage: vi.fn(),
    onClose: vi.fn(),
    isFinalClose: (code: number) => code === NOT_LOGGED_IN_CLOSE,
  };
  const connection = keepWebSocketOpen(SOCKET_URL, listeners, createSocket);
  const latestSocket = () => sockets.at(-1) ?? new FakeSocket();
  return { sockets, latestSocket, listeners, connection };
}

describe("keepWebSocketOpen", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("says connected every time the socket opens, also after a reconnect", () => {
    const { latestSocket, listeners } = keepFakeSocketOpen();

    latestSocket().open();
    latestSocket().closeFromServer(DROPPED_CLOSE);
    vi.advanceTimersByTime(FIRST_PAUSE_MS);
    latestSocket().open();

    expect(listeners.onConnect).toHaveBeenCalledTimes(2);
  });

  it("hands on each message", () => {
    const { latestSocket, listeners } = keepFakeSocketOpen();

    latestSocket().receive("hello");

    expect(listeners.onMessage).toHaveBeenCalledWith("hello");
  });

  it.each([DROPPED_CLOSE, NOT_LOGGED_IN_CLOSE])("tells the close code %i", (code) => {
    const { latestSocket, listeners } = keepFakeSocketOpen();

    latestSocket().closeFromServer(code);

    expect(listeners.onClose).toHaveBeenCalledExactlyOnceWith(code);
  });

  it("connects again one second after the connection drops", () => {
    const { sockets, latestSocket } = keepFakeSocketOpen();

    latestSocket().closeFromServer(DROPPED_CLOSE);
    vi.advanceTimersByTime(FIRST_PAUSE_MS - 1);
    expect(sockets).toHaveLength(1);

    vi.advanceTimersByTime(1);
    expect(sockets).toHaveLength(2);
  });

  it("waits longer after each failed try", () => {
    const { sockets, latestSocket } = keepFakeSocketOpen();

    latestSocket().closeFromServer(DROPPED_CLOSE);
    vi.advanceTimersByTime(FIRST_PAUSE_MS);
    latestSocket().closeFromServer(DROPPED_CLOSE);
    vi.advanceTimersByTime(SECOND_PAUSE_MS - 1);
    expect(sockets).toHaveLength(2);

    vi.advanceTimersByTime(1);
    latestSocket().closeFromServer(DROPPED_CLOSE);
    vi.advanceTimersByTime(THIRD_PAUSE_MS);
    expect(sockets).toHaveLength(4);
  });

  it("waits only one second again once a connect worked", () => {
    const { sockets, latestSocket } = keepFakeSocketOpen();
    latestSocket().closeFromServer(DROPPED_CLOSE);
    vi.advanceTimersByTime(FIRST_PAUSE_MS);

    latestSocket().open();
    latestSocket().closeFromServer(DROPPED_CLOSE);
    vi.advanceTimersByTime(FIRST_PAUSE_MS);

    expect(sockets).toHaveLength(3);
  });

  it("stops trying when the server closes for good", () => {
    const { sockets, latestSocket } = keepFakeSocketOpen();

    latestSocket().closeFromServer(NOT_LOGGED_IN_CLOSE);
    vi.advanceTimersByTime(LONG_AFTER_MS);

    expect(sockets).toHaveLength(1);
  });

  it("closes the socket when we are done with it", () => {
    const { latestSocket, connection } = keepFakeSocketOpen();

    connection.close();

    expect(latestSocket().close).toHaveBeenCalledWith(NORMAL_CLOSE);
  });

  it("stops a planned reconnect when we are done with it", () => {
    const { sockets, latestSocket, connection } = keepFakeSocketOpen();
    latestSocket().closeFromServer(DROPPED_CLOSE);

    connection.close();
    vi.advanceTimersByTime(LONG_AFTER_MS);

    expect(sockets).toHaveLength(1);
  });
});
