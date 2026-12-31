import { pauseBeforeTryingAgain } from "./tryAgain";

const NORMAL_CLOSE = 1000;

export type SocketListeners = {
  onOpen: () => void;
  onMessage: (message: string) => void;
  onClose: (code: number) => void;
};

export type LiveConnectionListeners = {
  onConnect: () => void;
  onMessage: (message: string) => void;
  onClose: (code: number) => void;
  isFinalClose: (code: number) => boolean;
};

export type OpenWebSocket = { close: () => void };

type BrowserSocket = Pick<WebSocket, "addEventListener" | "close">;
type CreateSocket = (url: string) => BrowserSocket;

export function keepWebSocketOpen(
  url: string,
  listeners: LiveConnectionListeners,
  createSocket: CreateSocket = createBrowserSocket,
): OpenWebSocket {
  let failedTries = 0;
  let nextTry: ReturnType<typeof setTimeout> | undefined;
  let socket = connect();

  function connect(): OpenWebSocket {
    const socketListeners = { onOpen, onMessage: listeners.onMessage, onClose };
    return openWebSocket(url, socketListeners, createSocket);
  }

  function onOpen() {
    failedTries = 0;
    listeners.onConnect();
  }

  function onClose(code: number) {
    listeners.onClose(code);
    if (listeners.isFinalClose(code)) return;
    nextTry = setTimeout(connectAgain, pauseBeforeTryingAgain(failedTries));
    failedTries += 1;
  }

  function connectAgain() {
    socket = connect();
  }

  return {
    close() {
      clearTimeout(nextTry);
      socket.close();
    },
  };
}

export function openWebSocket(
  url: string,
  listeners: SocketListeners,
  createSocket: CreateSocket = createBrowserSocket,
): OpenWebSocket {
  const socket = createSocket(url);
  const stopListening = new AbortController();
  listenTo(socket, listeners, stopListening.signal);
  return {
    close() {
      stopListening.abort();
      socket.close(NORMAL_CLOSE);
    },
  };
}

function listenTo(socket: BrowserSocket, listeners: SocketListeners, signal: AbortSignal) {
  socket.addEventListener("open", () => listeners.onOpen(), { signal });
  socket.addEventListener("message", (event) => handOnText(event.data, listeners), { signal });
  socket.addEventListener("close", (event) => listeners.onClose(event.code), { signal });
}

function handOnText(data: unknown, listeners: SocketListeners) {
  if (typeof data === "string") listeners.onMessage(data);
}

function createBrowserSocket(url: string): BrowserSocket {
  return new WebSocket(url);
}
