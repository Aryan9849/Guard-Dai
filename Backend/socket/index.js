// backend/socket/index.js
import { Server } from "socket.io";
import { registerSocketHandlers } from "./socketHandlers.js";

let io;

export const initSocket = (server) => {
  if (io) return io;

  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // ✅ Attach all socket handlers
  registerSocketHandlers(io);

  console.log("🚀 Socket.io initialized properly");

  return io;
};

export const getIO = () => {
  if (!io) throw new Error("Socket.io not initialized!");
  return io;
};