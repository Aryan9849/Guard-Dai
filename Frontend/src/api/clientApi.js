// api/clientApi.js
import api from "./axios";

// =======================
// CREATE CLIENT TASK
// =======================
export const createClientTask = async (payload) => {
  try {
    const res = await api.post("/guard-requests/create", payload);
    return res.data;
  } catch (err) {
    console.error("Error creating task:", err);
    throw err;
  }
};

// =======================
// GET ALL CLIENT TASKS
// =======================
export const getClientTasks = async () => {
  try {
    const res = await api.get("/clients/tasks");
    return res.data;
  } catch (err) {
    console.error("Error fetching tasks:", err);
    throw err;
  }
};

// =======================
// GET CLIENT NOTIFICATIONS
// =======================
export const getClientNotifications = async () => {
  try {
    const res = await api.get("/clients/notifications");
    return res.data;
  } catch (err) {
    console.error("Error fetching notifications:", err);
    throw err;
  }
};

// =======================
// CLIENT LOGIN
// =======================
export const loginClient = async (email, password) => {
  const res = await api.post("/clients/login", { email, password });
  const { token, client } = res.data;

  // Save token and clientId in localStorage
  localStorage.setItem("token", token);
  localStorage.setItem("clientId", client._id);

  return client;
};

// =======================
// CLIENT LOGOUT
// =======================
export const logoutClient = async () => {
  await api.get("/clients/logout"); // backend clears cookie if used
  localStorage.removeItem("token");
  localStorage.removeItem("clientId");
};
