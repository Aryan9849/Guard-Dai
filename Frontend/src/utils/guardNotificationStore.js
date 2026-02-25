// ==============================
// Guard Notification Store (Persistent)
// ==============================
const STORAGE_KEY = "guard_notifications";

// Load from localStorage
let notifications = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let listeners = [];

// Helper to save to localStorage
const saveToStorage = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
  listeners.forEach((cb) => cb([...notifications]));
};

// Add a notification
export const addGuardNotification = (notif) => {
  // Ensure createdAt exists
  const safeNotif = { ...notif, createdAt: notif.createdAt || new Date().toISOString() };
  notifications.unshift(safeNotif);
  saveToStorage();
};

// Mark a single notification as read
export const markGuardNotificationRead = (id) => {
  notifications = notifications.map((n) =>
    n.id === id ? { ...n, read: true } : n
  );
  saveToStorage();
};

// Mark all as read
export const markAllGuardNotificationsRead = () => {
  notifications = notifications.map((n) => ({ ...n, read: true }));
  saveToStorage();
};

// Clear all notifications
export const clearGuardNotifications = () => {
  notifications = [];
  saveToStorage();
};

// Get all notifications (for initial load)
export const getGuardNotifications = () => [...notifications];

// Subscribe to store changes
export const subscribeGuardNotifications = (cb) => {
  listeners.push(cb);
  cb([...notifications]); // send initial data
  return () => {
    listeners = listeners.filter((l) => l !== cb);
  };
};

// Count unread notifications
export const getUnreadCount = () => notifications.filter((n) => !n.read).length;
