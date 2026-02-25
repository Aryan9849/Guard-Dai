// src/api/guardApi.js
import api from "./axios";
import {
  getAvailableRequests,
  addOngoingTask,
  removeAvailableRequest,
  addPendingTask,
  removePendingTask,
} from "../utils/guardTaskStore";
import { addGuardNotification } from "../utils/guardNotificationStore";

/**
 * ============================
 * FETCH ALL AVAILABLE TASKS
 * ============================
 */
export const fetchAvailableTasks = async () => {
  try {
    const res = await api.get("/guards/requests/available");
    return res.data.requests || [];
  } catch (err) {
    console.error("Error fetching available tasks:", err.response?.data || err.message);
    throw err;
  }
};

/**
 * ============================
 * FETCH PENDING TASKS
 * ============================
 */
export const fetchPendingTasks = async () => {
  try {
    const res = await api.get("/guards/tasks/pending");
    return res.data.tasks || [];
  } catch (err) {
    console.error("Error fetching pending tasks:", err.response?.data || err.message);
    throw err;
  }
};

/**
 * ============================
 * FETCH ONGOING TASKS
 * ============================
 */
export const fetchOngoingTasks = async () => {
  try {
    const res = await api.get("/guards/tasks/ongoing");
    return res.data.tasks || [];
  } catch (err) {
    console.error("Error fetching ongoing tasks:", err.response?.data || err.message);
    throw err;
  }
};

/**
 * ============================
 * ACCEPT TASK
 * ============================
 * @param taskId
 * @param isVerified (from GuardContext)
 */
export const acceptTask = async (taskId, isVerified) => {
  if (!isVerified) {
    throw new Error("Guard is not police verified! Cannot accept task.");
  }

  try {
    const res = await api.post(`/guards/tasks/accept/${taskId}`);
    const acceptedTask = res.data.task;

    // Update local stores
    removeAvailableRequest(taskId);
    addOngoingTask(acceptedTask);

    // Add notification
    addGuardNotification({
      id: acceptedTask._id,
      text: `You accepted the task at ${acceptedTask.location || "Unknown"}`,
      read: false,
      timestamp: new Date().toISOString(),
      taskId: acceptedTask._id,
    });

    return acceptedTask;
  } catch (err) {
    console.error("Error accepting task:", err.response?.data || err.message);
    throw err;
  }
};

/**
 * ============================
 * MARK TASK AS COMPLETED
 * ============================
 */
export const completeTask = async (taskId) => {
  try {
    const res = await api.post(`/guards/tasks/complete/${taskId}`);
    const completedTask = res.data.task;

    // Add notification
    addGuardNotification({
      id: completedTask._id,
      text: `Task completed at ${completedTask.location || "Unknown"}`,
      read: false,
      timestamp: new Date().toISOString(),
      taskId: completedTask._id,
    });

    return completedTask;
  } catch (err) {
    console.error("Error completing task:", err.response?.data || err.message);
    throw err;
  }
};

/**
 * ============================
 * FETCH GUARD NOTIFICATIONS
 * ============================
 */
export const fetchGuardNotifications = async () => {
  try {
    const res = await api.get("/guards/notifications");
    return res.data.notifications || [];
  } catch (err) {
    console.error("Error fetching notifications:", err.response?.data || err.message);
    throw err;
  }
};

/**
 * ============================
 * LOGIN GUARD
 * ============================
 */
export const loginGuard = async (email, password) => {
  try {
    const res = await api.post("/guards/login", { email, password });
    const { token, guard } = res.data;

    // Save token and guard info in localStorage
    localStorage.setItem("token", token);
    localStorage.setItem("guard", JSON.stringify(guard));
    localStorage.setItem("guardId", guard?._id || null);

    return guard;
  } catch (err) {
    console.error("Error logging in guard:", err.response?.data || err.message);
    throw err;
  }
};

/**
 * ============================
 * LOGOUT GUARD
 * ============================
 */
export const logoutGuard = async () => {
  try {
    await api.get("/guards/logout"); // clear server session/cookie if any
    localStorage.removeItem("token");
    localStorage.removeItem("guard");
    localStorage.removeItem("guardId");
  } catch (err) {
    console.error("Error logging out guard:", err.response?.data || err.message);
    throw err;
  }
};