// src/socket/clientSocket.js
import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:4000";

// SINGLE socket instance
export const clientSocket = io(SOCKET_URL, {
  autoConnect: false,
  transports: ["websocket"],
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 500,
  reconnectionDelayMax: 2000,
});

let currentClientId = null;

// 🔥 Event handlers injected from React
let handlers = {
  onRequestCreated: null,
  onRequestUpdated: null,
  onGuardAccepted: null,
};

// -------------------------
// Internal: register client with server
// -------------------------
const registerClient = () => {
  if (currentClientId && clientSocket.connected) {
    clientSocket.emit("client:register", { clientId: currentClientId });
    console.log("📌 CLIENT REGISTERED:", currentClientId);
  }
};

// -------------------------
// Setup socket event listeners (only once)
// -------------------------
const setupSocketEvents = () => {
  if (clientSocket._eventsSetup) return;
  clientSocket._eventsSetup = true;

  clientSocket.on("connect", () => {
    console.log("✅ CLIENT SOCKET CONNECTED:", clientSocket.id);
    registerClient();
  });

  clientSocket.on("disconnect", (reason) => {
    console.warn("⚠️ CLIENT SOCKET DISCONNECTED:", reason);
  });

  clientSocket.on("connect_error", (err) => {
    console.error("❌ CLIENT SOCKET connect_error:", err.message);
  });

  clientSocket.on("reconnect_attempt", (attemptNumber) => {
    console.log(`🔄 CLIENT SOCKET RECONNECT ATTEMPT #${attemptNumber}`);
  });

  clientSocket.on("reconnect", (attemptNumber) => {
    console.log(`♻️ CLIENT SOCKET RECONNECTED after ${attemptNumber} attempts`);
    registerClient(); // Ensure clientId is re-registered after reconnect
  });

  clientSocket.on("reconnect_failed", () => {
    console.error("❌ CLIENT SOCKET RECONNECT FAILED");
  });

  // --------------------------
  // CLIENT EVENTS
  // --------------------------
  clientSocket.on("client:requestCreated", (data) => {
    console.log("📬 client:requestCreated:", data);
    handlers.onRequestCreated?.(data);
  });

  clientSocket.on("client:guardAccepted", (payload) => {
    console.log("🟢 client:guardAccepted:", payload);
    handlers.onGuardAccepted?.(payload);
  });

  clientSocket.on("client:requestUpdated", (payload) => {
    console.log("📢 client:requestUpdated:", payload);
    handlers.onRequestUpdated?.(payload);
  });

  clientSocket.on("client:requestFailed", (data) => {
    console.error("❌ client:requestFailed:", data);
  });
};

// -------------------------
// CONNECT AND REGISTER CLIENT
// -------------------------
export const connectClientSocket = ({
  clientId,
  onRequestCreated,
  onRequestUpdated,
  onGuardAccepted,
}) => {
  if (!clientId) {
    console.warn("⚠️ connectClientSocket skipped: no clientId yet");
    return;
  }

  currentClientId = clientId;

  // Update handlers every time
  handlers.onRequestCreated = onRequestCreated;
  handlers.onRequestUpdated = onRequestUpdated;
  handlers.onGuardAccepted = onGuardAccepted;

  setupSocketEvents();

  if (!clientSocket.connected) {
    clientSocket.connect();
  } else {
    registerClient();
  }
};

// -------------------------
// DISCONNECT
// -------------------------
export const disconnectClientSocket = () => {
  if (!clientSocket.connected) return;
  currentClientId = null;
  clientSocket.disconnect();
  console.log("🔌 CLIENT SOCKET MANUALLY DISCONNECTED");
};

// -------------------------
// CLIENT CREATE REQUEST
// -------------------------
export const clientCreateRequest = (payload) => {
  if (!clientSocket.connected) clientSocket.connect();
  clientSocket.emit("client:createRequest", payload);
};

// -------------------------
// CLIENT CONFIRM GUARD
// -------------------------
export const confirmGuardRequest = ({ clientId, requestId, guardId, accepted = true }) => {
  if (!clientId || !requestId || !guardId) return;
  clientSocket.emit("client:confirmRequest", { clientId, requestId, guardId, accepted });
};

export default clientSocket;