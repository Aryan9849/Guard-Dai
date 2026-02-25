// src/context/ClientContext.jsx
import React, { createContext, useState, useEffect, useCallback } from "react";
import api from "../api/axios";
import clientSocket, { connectClientSocket, disconnectClientSocket } from "../socket/clientSocket";

export const ClientDataContext = createContext({});

const ClientContext = ({ children }) => {
  const [client, setClient] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [totalSpent, setTotalSpent] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [clientId, setClientId] = useState(localStorage.getItem("clientId") || null);

  // -------------------------
  // LocalStorage keys
  // -------------------------
  const TASKS_KEY = clientId ? `tasks_${clientId}` : null;
  const SELECTED_TASK_KEY = clientId ? `selectedTask_${clientId}` : null;
  const TOTAL_KEY = clientId ? `clientTotalSpent_${clientId}` : null;
  const CLIENT_KEY = clientId ? `client_${clientId}` : null;
  const TOKEN_KEY = clientId ? `token_${clientId}` : null;

  // -------------------------
  // Load client session on mount
  // -------------------------
  useEffect(() => {
    if (!clientId) {
      setIsLoading(false);
      return;
    }

    const storedClient = localStorage.getItem(CLIENT_KEY);
    const storedToken = localStorage.getItem(TOKEN_KEY);
    const storedTasks = localStorage.getItem(TASKS_KEY);
    const storedSelectedTask = localStorage.getItem(SELECTED_TASK_KEY);
    const storedTotal = localStorage.getItem(TOTAL_KEY);

    if (storedClient) setClient(JSON.parse(storedClient));
    if (storedToken) setToken(storedToken);
    if (storedTasks) setTasks(JSON.parse(storedTasks));
    if (storedSelectedTask) setSelectedTask(JSON.parse(storedSelectedTask));
    if (storedTotal) setTotalSpent(parseFloat(storedTotal));

    setIsLoading(false);
  }, []);

  // -------------------------
  // Save client session
  // -------------------------
  const saveClientSession = useCallback((clientData, authToken) => {
    if (!clientData?._id || !authToken) return;

    setClient(clientData);
    setToken(authToken);
    setClientId(clientData._id);

    localStorage.setItem("clientId", clientData._id);
    localStorage.setItem(`client_${clientData._id}`, JSON.stringify(clientData));
    localStorage.setItem(`token_${clientData._id}`, authToken);
  }, []);

  // -------------------------
  // Clear client session
  // -------------------------
  const clearClientSession = useCallback(() => {
    if (!clientId) return;

    setClient(null);
    setToken(null);
    setTasks([]);
    setSelectedTask(null);
    setTotalSpent(0);
    setNotifications([]);

    localStorage.removeItem("clientId");
    localStorage.removeItem(CLIENT_KEY);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TASKS_KEY);
    localStorage.removeItem(SELECTED_TASK_KEY);
    localStorage.removeItem(TOTAL_KEY);

    disconnectClientSocket();
  }, [clientId]);

  // -------------------------
  // Add to totalSpent (cumulative)
  // -------------------------
  const addToTotalSpent = useCallback((amount) => {
    if (!amount || isNaN(amount) || amount <= 0) return;
    setTotalSpent(prev => {
      const newTotal = prev + amount;
      if (TOTAL_KEY) localStorage.setItem(TOTAL_KEY, newTotal.toString());
      return newTotal;
    });
  }, [TOTAL_KEY]);

  // -------------------------
  // Persist tasks (without recalculating totalSpent)
  // -------------------------
  useEffect(() => {
    if (!clientId) return;
    if (TASKS_KEY) localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  }, [tasks, clientId, TASKS_KEY]);

  // -------------------------
  // Persist selectedTask
  // -------------------------
  useEffect(() => {
    if (!clientId) return;
    if (selectedTask) localStorage.setItem(SELECTED_TASK_KEY, JSON.stringify(selectedTask));
    else localStorage.removeItem(SELECTED_TASK_KEY);
  }, [selectedTask, clientId, SELECTED_TASK_KEY]);

  // -------------------------
  // Fetch profile
  // -------------------------
  useEffect(() => {
    if (!token) return;

    const fetchProfile = async () => {
      try {
        const res = await api.get("/clients/profile");
        const clientData = res.data;
        saveClientSession(clientData, token);
      } catch (err) {
        console.error("❌ Error fetching client profile:", err);
      }
    };

    fetchProfile();
  }, [token, saveClientSession]);

  // -------------------------
  // Fetch tasks
  // -------------------------
  useEffect(() => {
    if (!token || !client?._id) return;

    const fetchTasks = async () => {
      try {
        const res = await api.get("/clients/tasks");
        const fetchedTasks = res.data.tasks || [];

        const normalized = fetchedTasks.map(t => ({
          ...t,
          confirmedGuard: t.confirmedGuard && typeof t.confirmedGuard === "object" ? t.confirmedGuard : null,
          assignedGuards: Array.isArray(t.assignedGuards)
            ? t.assignedGuards.map(g =>
                typeof g === "object"
                  ? g
                  : { _id: g, fullname: { firstname: "-", lastname: "-" }, phone: "-", rating: 0 }
              )
            : [],
        }));

        setTasks(normalized);
      } catch (err) {
        console.error("❌ Error fetching client tasks:", err);
      }
    };

    fetchTasks();
  }, [token, client?._id]);

  // -------------------------
  // Normalize socket task update
  // -------------------------
  const normalizeRequest = useCallback((request) => {
    const prevTask = tasks.find(t => t._id === request._id);

    return {
      ...request,
      confirmedGuard: request.confirmedGuard
        ? typeof request.confirmedGuard === "object"
          ? request.confirmedGuard
          : prevTask?.confirmedGuard || { _id: request.confirmedGuard, fullname: { firstname: "-", lastname: "-" }, phone: "-", rating: 0 }
        : null,
      assignedGuards: Array.isArray(request.assignedGuards)
        ? request.assignedGuards.map(g => {
            if (typeof g === "object") return g;
            const prevGuard = prevTask?.assignedGuards?.find(ag => ag._id === g);
            return prevGuard || { _id: g, fullname: { firstname: "-", lastname: "-" }, phone: "-", rating: 0 };
          })
        : [],
    };
  }, [tasks]);

  // -------------------------
  // Socket connection
  // -------------------------
  useEffect(() => {
    if (!token || !client?._id) return;

    const updateTaskInState = (request) => {
      const normalized = normalizeRequest(request);

      setTasks(prev => {
        const exists = prev.find(t => t._id === normalized._id);
        return exists ? prev.map(t => (t._id === normalized._id ? normalized : t)) : [normalized, ...prev];
      });

      setSelectedTask(prev => (prev?._id === normalized._id ? normalized : prev));
    };

    connectClientSocket({
      clientId: client._id,
      onGuardAccepted: ({ request }) => request?._id && updateTaskInState(request),
      onRequestCreated: ({ request }) => request?._id && updateTaskInState(request),
      onRequestUpdated: ({ request }) => {
        if (!request?._id) return;
        updateTaskInState(request);
        setNotifications(prev => [...prev, { type: "confirmation", request }]);
      },
    });

    // 🔹 NO cleanup: keep socket alive on refresh
  }, [token, client?._id, normalizeRequest]);

  return (
    <ClientDataContext.Provider
      value={{
        client,
        setClient: (data) => saveClientSession(data, token),
        tasks,
        setTasks,
        selectedTask,
        setSelectedTask,
        totalSpent,
        addToTotalSpent, // ✅ new function to add spent
        notifications,
        setNotifications,
        socket: clientSocket,
        token,
        saveClientSession,
        clearClientSession,
        isLoading,
      }}
    >
      {children}
    </ClientDataContext.Provider>
  );
};

export default ClientContext;