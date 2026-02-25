// src/context/GuardContext.jsx
import React, { createContext, useEffect, useState } from "react";
import { connectGuardSocket, disconnectGuardSocket } from "../socket/guardSocket";
import {
  getTasksFromStorage,
  subscribeOngoingTasks,
  addOngoingTask,
  removeOngoingTask,
  markTaskCompleted,
  saveAvailableRequests,
  savePendingTasks,
  saveOngoingTasks,
  subscribeAvailableRequests,
  subscribePendingTasks,
} from "../utils/guardTaskStore";

export const GuardDataContext = createContext();

const GuardContext = ({ children }) => {
  const [token, setToken] = useState(null);
  const [guard, setGuard] = useState(null);
  const [availableTasks, setAvailableTasks] = useState([]);
  const [pendingTasks, setPendingTasks] = useState([]);
  const [ongoingTasks, setOngoingTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const guardId = guard?._id;

  // =========================
  // Load guard, token, & tasks from sessionStorage/localStorage
  // =========================
  useEffect(() => {
    const lastGuardId = sessionStorage.getItem("guardId");
    if (lastGuardId) {
      const storedGuard = sessionStorage.getItem(`guard_${lastGuardId}`);
      const storedToken = sessionStorage.getItem(`token_${lastGuardId}`);
      if (storedGuard) setGuard(JSON.parse(storedGuard));
      if (storedToken) setToken(storedToken);

      // Load all tasks for this guard
      const { available, pending, ongoing } = getTasksFromStorage(lastGuardId);
      setAvailableTasks(available);
      setPendingTasks(pending);
      setOngoingTasks(ongoing);
    }
    setIsLoading(false);
  }, []);

  // =========================
  // Subscribe to task updates (tab-isolated)
  // =========================
  useEffect(() => {
    if (!guardId) return;

    const unsubAvailable = subscribeAvailableRequests(setAvailableTasks, guardId);
    const unsubPending = subscribePendingTasks(setPendingTasks, guardId);
    const unsubOngoing = subscribeOngoingTasks(setOngoingTasks, guardId);

    return () => {
      unsubAvailable();
      unsubPending();
      unsubOngoing();
    };
  }, [guardId]);

  // =========================
  // Connect guard socket (only if logged in in this tab)
  // =========================
  useEffect(() => {
    if (!guardId) return;

    connectGuardSocket(guardId);
    console.log("🟢 Guard socket connected:", guardId);

    return () => {
      disconnectGuardSocket();
      console.log("🔴 Guard socket disconnected");
    };
  }, [guardId]);

  // =========================
  // Police verification helper
  // =========================
  const isVerified = React.useMemo(() => {
    const val = guard?.documents?.policeVerification;
    return val === true || val === "true" || val === 1 || val === "1";
  }, [guard]);

  // =========================
  // Login helper (tab-isolated sessionStorage)
  // =========================
  const handleLogin = (newToken, guardData) => {
    setToken(newToken);
    setGuard(guardData);

    const guardKey = `guard_${guardData._id}`;
    const tokenKey = `token_${guardData._id}`;

    sessionStorage.setItem(guardKey, JSON.stringify(guardData));
    sessionStorage.setItem(tokenKey, newToken);
    sessionStorage.setItem("guardId", guardData._id);

    // Load tasks for this guard
    const { available, pending, ongoing } = getTasksFromStorage(guardData._id);
    setAvailableTasks(available);
    setPendingTasks(pending);
    setOngoingTasks(ongoing);

    console.log("🔑 Guard logged in successfully (tab-isolated sessionStorage)");
  };

  // =========================
  // Logout helper
  // =========================
  const handleLogout = () => {
    if (!guardId) return;

    const guardKey = `guard_${guardId}`;
    const tokenKey = `token_${guardId}`;

    setToken(null);
    setGuard(null);
    setAvailableTasks([]);
    setPendingTasks([]);
    setOngoingTasks([]);

    sessionStorage.removeItem(guardKey);
    sessionStorage.removeItem(tokenKey);
    sessionStorage.removeItem("guardId");

    disconnectGuardSocket();
    console.log("🗑 Guard logged out and sessionStorage cleared (tab-isolated)");
  };

  // =========================
  // Task manipulation helpers
  // =========================
  const addTask = (task) => {
    if (!guardId) return;
    addOngoingTask(task, guardId);
  };

  const removeTask = (taskId) => {
    if (!guardId) return;
    removeOngoingTask(taskId, guardId);
  };

  const completeTask = (taskId) => {
    if (!guardId) return;
    markTaskCompleted(taskId, guardId);
  };

  // =========================
  // Debug
  // =========================
  useEffect(() => {
    console.log("🛡 Current guard object:", guard);
    console.log("✔ isVerified:", isVerified);
    console.log("📦 Available tasks:", availableTasks);
    console.log("📦 Pending tasks:", pendingTasks);
    console.log("📦 Ongoing tasks:", ongoingTasks);
  }, [guard, isVerified, availableTasks, pendingTasks, ongoingTasks]);

  return (
    <GuardDataContext.Provider
      value={{
        guard,
        setGuard,
        guardId,
        isVerified,
        handleLogout,
        handleLogin,
        token,
        availableTasks,
        pendingTasks,
        ongoingTasks,
        setAvailableTasks,
        setPendingTasks,
        setOngoingTasks,
        addTask,
        removeTask,
        completeTask,
        isLoading,
      }}
    >
      {children}
    </GuardDataContext.Provider>
  );
};

export default GuardContext;