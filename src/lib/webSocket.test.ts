import { describe, expect, it, vi } from "vitest";

import { openWebSocket } from "./webSocket";

const SOCKET_URL = "ws://api.test/ws/notifications/";
const NORMAL_CLOSE = 1000;
const NOT_LOGGED_IN_CLOSE = 4401;

class FakeSocket extends EventTarget {
  close = vi.fn();

  receive(data: unknown) {
    this.dispatchEvent(new MessageEvent("message", { data }));
  }

  closeFromServer(code: number) {
    this.dispatchEvent(Object.assign(new Event("close"), { code }));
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

    socket.dispatchEvent(new Event("open"));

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
