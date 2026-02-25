// src/utils/taskHelpers.js

export const PRIORITY_LABELS = {
  high: "High Priority",
  medium: "Medium Priority",
  low: "Low Priority",
};

export const STATUS_LABELS = {
  pending: "Pending",
  accepted: "Accepted",
  ongoing: "Ongoing",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const SHIFT_LABELS = {
  day: "Day Shift",
  night: "Night Shift",
  full: "24 Hours",
};

export function formatNPR(amount) {
  if (amount === null || amount === undefined) return "NPR 0";
  return `NPR ${Number(amount).toLocaleString("en-IN")}`;
}

export function formatDateTime(isoString) {
  try {
    const date = new Date(isoString);
    return date.toLocaleString();
  } catch {
    return isoString;
  }
}

export function getPriorityRank(priority) {
  const order = { high: 3, medium: 2, low: 1 };
  return order[priority] || 0;
}

export function getStatusColor(status) {
  // Tailwind classes (used in UI)
  if (status === "pending") return "bg-yellow-500/15 text-yellow-200 border-yellow-500/30";
  if (status === "accepted") return "bg-emerald-500/15 text-emerald-200 border-emerald-500/30";
  if (status === "ongoing") return "bg-cyan-500/15 text-cyan-200 border-cyan-500/30";
  if (status === "completed") return "bg-zinc-500/15 text-zinc-200 border-zinc-500/30";
  if (status === "cancelled") return "bg-rose-500/15 text-rose-200 border-rose-500/30";
  return "bg-white/10 text-white/70 border-white/10";
}

export function getPriorityColor(priority) {
  if (priority === "high") return "bg-rose-500/15 text-rose-200 border-rose-500/30";
  if (priority === "medium") return "bg-orange-500/15 text-orange-200 border-orange-500/30";
  if (priority === "low") return "bg-sky-500/15 text-sky-200 border-sky-500/30";
  return "bg-white/10 text-white/70 border-white/10";
}

export function getShiftChip(shift) {
  if (shift === "day") return "bg-white/5 border-white/10 text-white/70";
  if (shift === "night") return "bg-indigo-500/10 border-indigo-500/20 text-indigo-200";
  if (shift === "full") return "bg-purple-500/10 border-purple-500/20 text-purple-200";
  return "bg-white/5 border-white/10 text-white/70";
}
