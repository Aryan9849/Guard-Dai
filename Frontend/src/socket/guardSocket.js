import { io } from "socket.io-client";
import {
  addOngoingTask,
  removeAvailableRequest,
  addAvailableRequest,
  addPendingTask,
  removePendingTask,
  removeOngoingTask,
  setAllTasksFromStorage,
  getTasksFromStorage,
} from "../utils/guardTaskStore";
import { addGuardNotification } from "../utils/guardNotificationStore";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:4000";

// SINGLETON GUARD SOCKET
export const guardSocket = io(SOCKET_URL, {
  autoConnect: false,
  transports: ["websocket"],
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 500,
  reconnectionDelayMax: 2000,
});

let listenersInitialized = false;
let currentGuardId = localStorage.getItem("currentGuardId") || null;

// ==============================
// SETUP SOCKET LISTENERS (ONCE)
// ==============================
const setupSocketListeners = () => {
  if (listenersInitialized) return;
  listenersInitialized = true;

  // --------------------------
  // CONNECTION EVENTS
  // --------------------------
  guardSocket.on("connect", () => {
    console.log("✅ GUARD SOCKET CONNECTED:", guardSocket.id);

    if (currentGuardId) {
      guardSocket.emit("guard:register", { guardId: currentGuardId });
      console.log("📤 guard:register emitted:", currentGuardId);

      // ✅ FIX: Load tasks correctly using guardId
      const storedTasks = getTasksFromStorage(currentGuardId);
      if (storedTasks) {
        setAllTasksFromStorage(storedTasks, currentGuardId);
      }
    }
  });

  guardSocket.on("disconnect", (reason) => {
    console.warn("⚠️ GUARD SOCKET DISCONNECTED:", reason);
  });

  guardSocket.on("connect_error", (err) => {
    console.error("❌ GUARD SOCKET connect_error:", err.message);
  });

  guardSocket.on("reconnect", (attempt) => {
    console.log(`♻️ GUARD SOCKET RECONNECTED after ${attempt} attempt(s)`);

    if (currentGuardId) {
      guardSocket.emit("guard:register", { guardId: currentGuardId });
      console.log("📤 guard:register re-emitted after reconnect");
    }
  });

  // --------------------------
  // GUARD EVENTS
  // --------------------------
  guardSocket.on("guard:registered", (data) => {
    console.log("✅ guard:registered received:", data);
  });

  guardSocket.on("guard:newRequest", ({ request }) => {
    if (!request || !currentGuardId) return;

    console.log("📬 guard:newRequest received:", request);

    // ✅ FIX: Pass guardId
    addAvailableRequest(request, currentGuardId);

    addGuardNotification({
      id: request._id,
      text: `New request at ${request.location || "Unknown"}`,
      read: false,
      timestamp: new Date().toISOString(),
      taskId: request._id,
    });
  });

  guardSocket.on("guard:pendingClient", ({ request }) => {
    if (!request || !currentGuardId) return;

    console.log("🟡 guard:pendingClient received:", request);

    removeAvailableRequest(request._id, currentGuardId);
    addPendingTask(request, currentGuardId);

    addGuardNotification({
      id: request._id,
      text: `Awaiting client confirmation at ${request.location || "Unknown"}`,
      read: false,
      timestamp: new Date().toISOString(),
      taskId: request._id,
    });
  });

  guardSocket.on("guard:requestAccepted", ({ request }) => {
    if (!request || !currentGuardId) return;

    console.log("✅ guard:requestAccepted received:", request);

    removeAvailableRequest(request._id, currentGuardId);
    removePendingTask(request._id, currentGuardId);
    addOngoingTask(request, currentGuardId);

    addGuardNotification({
      id: request._id,
      text: `Client confirmed! Task started at ${request.location || "Unknown"}`,
      read: false,
      timestamp: new Date().toISOString(),
      taskId: request._id,
    });
  });

  guardSocket.on("guard:requestRejected", ({ request }) => {
    if (!request || !currentGuardId) return;

    console.log("❌ guard:requestRejected received:", request);

    removeAvailableRequest(request._id, currentGuardId);
    removePendingTask(request._id, currentGuardId);

    addGuardNotification({
      id: request._id,
      text: `Client rejected the request at ${request.location || "Unknown"}`,
      read: false,
      timestamp: new Date().toISOString(),
      taskId: request._id,
    });
  });

  // --------------------------
  // TASK COMPLETION EVENTS
  // --------------------------
  guardSocket.on("guard:taskCompletedConfirmed", ({ request, message }) => {
    if (!request || !currentGuardId) return;

    console.log("🟢 guard:taskCompletedConfirmed received:", request, message);

    removeOngoingTask(request._id, currentGuardId);

    addGuardNotification({
      id: request._id,
      text: message || `Task at ${request.location || "Unknown"} marked complete.`,
      read: false,
      timestamp: new Date().toISOString(),
      taskId: request._id,
    });
  });

  guardSocket.on("client:taskCompletedByGuard", ({ request, message }) => {
    if (!request || !currentGuardId) return;

    console.log("🟢 client:taskCompletedByGuard received:", request, message);

    removeOngoingTask(request._id, currentGuardId);

    addGuardNotification({
      id: request._id,
      text: message || `Task at ${request.location || "Unknown"} marked complete.`,
      read: false,
      timestamp: new Date().toISOString(),
      taskId: request._id,
    });
  });
};

// ==============================
// CONNECT GUARD SOCKET
// ==============================
export const connectGuardSocket = (guardId) => {
  if (!guardId) {
    console.warn("⚠️ Guard ID missing. Cannot connect.");
    return;
  }

  currentGuardId = guardId;
  localStorage.setItem("currentGuardId", guardId);

  setupSocketListeners();

  if (!guardSocket.connected) {
    console.log("🟢 Connecting guard socket...");
    guardSocket.connect();
  } else {
    console.log("🟢 Already connected. Re-registering guard...");
    guardSocket.emit("guard:register", { guardId: currentGuardId });
  }
};

// ==============================
// ACCEPT REQUEST
// ==============================
export const acceptGuardRequest = (guardId, requestId) => {
  if (!guardId || !requestId) {
    console.warn("⚠️ Missing guardId or requestId.");
    return;
  }

  console.log("🟡 Emitting guard:acceptRequest", { guardId, requestId });
  guardSocket.emit("guard:acceptRequest", { guardId, requestId });
};

// ==============================
// MARK TASK COMPLETE
// ==============================
export const markTaskCompleteSocket = ({ guardId, taskId }) => {
  if (!guardId || !taskId) {
    console.warn("⚠️ Missing guardId or taskId.");
    return;
  }

  console.log("🟢 Emitting guard:taskCompleted", { guardId, taskId });
  guardSocket.emit("guard:taskCompleted", { guardId, requestId: taskId });
};

// ==============================
// MANUAL DISCONNECT
// ==============================
export const disconnectGuardSocket = () => {
  if (guardSocket.connected) {
    guardSocket.disconnect();
    console.log("🔴 Guard socket manually disconnected");
  }

  currentGuardId = null;
  localStorage.removeItem("currentGuardId");
};

export default guardSocket;