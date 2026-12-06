const NORMAL_CLOSE = 1000;

export type SocketListeners = {
  onOpen: () => void;
  onMessage: (message: string) => void;
  onClose: (code: number) => void;
};

export type OpenWebSocket = { close: () => void };

type BrowserSocket = Pick<WebSocket, "addEventListener" | "close">;

export function openWebSocket(
  url: string,
  listeners: SocketListeners,
  createSocket: (url: string) => BrowserSocket = createBrowserSocket,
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
