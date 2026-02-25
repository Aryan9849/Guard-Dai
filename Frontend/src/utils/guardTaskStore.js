// utils/guardTaskStore.js

// ==============================
// LOCAL STORAGE KEYS BASE
// ==============================
const AVAILABLE_KEY_BASE = "guard_available_requests";
const PENDING_KEY_BASE = "guard_pending_tasks";
const ONGOING_KEY_BASE = "guard_ongoing_tasks";

// ==============================
// HELPERS
// ==============================
const safeParse = (key) => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : [];
  } catch (err) {
    console.error(`🔴 Error parsing ${key}:`, err);
    return [];
  }
};

const save = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// ==============================
// SUBSCRIBERS
// ==============================
const availableSubscribers = {};
const pendingSubscribers = {};
const ongoingSubscribers = {};

// ==============================
// KEYS PER GUARD
// ==============================
const getKey = (base, guardId) => (guardId ? `${base}_${guardId}` : base);

// ==============================
// CENTRAL HELPER TO NOTIFY SUBSCRIBERS
// ==============================
const notify = (subscribers, guardId, tasks) => {
  (subscribers[guardId] || []).forEach((cb) => cb(tasks));
};

// ==============================
// AVAILABLE REQUESTS STORE
// ==============================
export const getAvailableRequests = (guardId) =>
  safeParse(getKey(AVAILABLE_KEY_BASE, guardId));

export const saveAvailableRequests = (tasks, guardId) => {
  save(getKey(AVAILABLE_KEY_BASE, guardId), tasks);
  notify(availableSubscribers, guardId, tasks);
};

export const subscribeAvailableRequests = (callback, guardId) => {
  if (!guardId) return () => {};
  availableSubscribers[guardId] = availableSubscribers[guardId] || [];
  availableSubscribers[guardId].push(callback);
  callback(getAvailableRequests(guardId));
  return () => {
    availableSubscribers[guardId] = availableSubscribers[guardId].filter(
      (cb) => cb !== callback
    );
  };
};

export const addAvailableRequest = (task, guardId) => {
  const tasks = getAvailableRequests(guardId);
  if (!tasks.some((t) => t._id === task._id)) {
    saveAvailableRequests([task, ...tasks], guardId);
  }
};

export const removeAvailableRequest = (taskId, guardId) => {
  const updated = getAvailableRequests(guardId).filter((t) => t._id !== taskId);
  saveAvailableRequests(updated, guardId);
};

export const clearAvailableRequests = (guardId) => {
  save(getKey(AVAILABLE_KEY_BASE, guardId), []);
  notify(availableSubscribers, guardId, []);
};

// ==============================
// PENDING TASKS STORE
// ==============================
export const getPendingTasks = (guardId) =>
  safeParse(getKey(PENDING_KEY_BASE, guardId));

export const savePendingTasks = (tasks, guardId) => {
  save(getKey(PENDING_KEY_BASE, guardId), tasks);
  notify(pendingSubscribers, guardId, tasks);
};

export const subscribePendingTasks = (callback, guardId) => {
  if (!guardId) return () => {};
  pendingSubscribers[guardId] = pendingSubscribers[guardId] || [];
  pendingSubscribers[guardId].push(callback);
  callback(getPendingTasks(guardId));
  return () => {
    pendingSubscribers[guardId] = pendingSubscribers[guardId].filter(
      (cb) => cb !== callback
    );
  };
};

export const addPendingTask = (task, guardId) => {
  const tasks = getPendingTasks(guardId);
  if (!tasks.some((t) => t._id === task._id)) {
    savePendingTasks([task, ...tasks], guardId);
  }
};

export const removePendingTask = (taskId, guardId) => {
  const updated = getPendingTasks(guardId).filter((t) => t._id !== taskId);
  savePendingTasks(updated, guardId);
};

export const clearPendingTasks = (guardId) => {
  save(getKey(PENDING_KEY_BASE, guardId), []);
  notify(pendingSubscribers, guardId, []);
};

// ==============================
// ONGOING TASKS STORE
// ==============================
export const getOngoingTasks = (guardId) =>
  safeParse(getKey(ONGOING_KEY_BASE, guardId));

export const saveOngoingTasks = (tasks, guardId) => {
  save(getKey(ONGOING_KEY_BASE, guardId), tasks);
  notify(ongoingSubscribers, guardId, tasks);
};

export const subscribeOngoingTasks = (callback, guardId) => {
  if (!guardId) return () => {};
  ongoingSubscribers[guardId] = ongoingSubscribers[guardId] || [];
  ongoingSubscribers[guardId].push(callback);
  callback(getOngoingTasks(guardId));
  return () => {
    ongoingSubscribers[guardId] = ongoingSubscribers[guardId].filter(
      (cb) => cb !== callback
    );
  };
};

export const addOngoingTask = (task, guardId) => {
  const tasks = getOngoingTasks(guardId);
  if (!tasks.some((t) => t._id === task._id)) {
    saveOngoingTasks([task, ...tasks], guardId);
  }
};

export const removeOngoingTask = (taskId, guardId) => {
  const updated = getOngoingTasks(guardId).filter((t) => t._id !== taskId);
  saveOngoingTasks(updated, guardId);
};

export const markTaskCompleted = (taskId, guardId) => {
  const tasks = getOngoingTasks(guardId).map((t) =>
    t._id === taskId ? { ...t, completed: true } : t
  );
  saveOngoingTasks(tasks, guardId);
};

export const clearOngoingTasks = (guardId) => {
  save(getKey(ONGOING_KEY_BASE, guardId), []);
  notify(ongoingSubscribers, guardId, []);
};

// ==============================
// MOVE TASK BETWEEN STORES
// ==============================
export const moveTaskToPending = (taskId, guardId) => {
  const task = getAvailableRequests(guardId).find((t) => t._id === taskId);
  if (!task) return;
  removeAvailableRequest(taskId, guardId);
  addPendingTask(task, guardId);
};

export const moveTaskToOngoing = (taskId, guardId) => {
  let task = getPendingTasks(guardId).find((t) => t._id === taskId);
  if (task) removePendingTask(taskId, guardId);
  else task = getAvailableRequests(guardId).find((t) => t._id === taskId) || {};
  if (!task._id) return;
  removeAvailableRequest(taskId, guardId);
  addOngoingTask(task, guardId);
};

// ==============================
// CENTRALIZED STORAGE FOR SOCKET RECONNECT
// ==============================
export const getTasksFromStorage = (guardId) => ({
  available: getAvailableRequests(guardId),
  pending: getPendingTasks(guardId),
  ongoing: getOngoingTasks(guardId),
});

export const setAllTasksFromStorage = ({ available = [], pending = [], ongoing = [] }, guardId) => {
  saveAvailableRequests(available, guardId);
  savePendingTasks(pending, guardId);
  saveOngoingTasks(ongoing, guardId);
};