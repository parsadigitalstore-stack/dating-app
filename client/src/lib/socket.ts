import { io, type Socket } from 'socket.io-client';
import { getToken } from './api.ts';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (socket && socket.connected) return socket;
  if (socket) {
    socket.auth = { token: getToken() };
    socket.connect();
    return socket;
  }
  socket = io('/', {
    auth: { token: getToken() },
    autoConnect: true,
  });
  return socket;
}

export function disconnectSocket(): void {
  socket?.disconnect();
  socket = null;
}
