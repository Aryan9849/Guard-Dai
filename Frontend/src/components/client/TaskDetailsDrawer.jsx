// src/components/client/TaskDetailsDrawer.jsx
import React, { useState, useContext, useEffect, useCallback } from "react";
import {
  X,
  MapPin,
  Calendar,
  Clock,
  Shield,
  User2,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

import { ClientDataContext } from "../../context/ClientContext";
import { confirmGuardRequest } from "../../socket/clientSocket";

export default function TaskDetailsDrawer({ task, onClose }) {
  const {
    client,
    socket,
    tasks,
    setTasks,
    selectedTask,
    setSelectedTask,
  } = useContext(ClientDataContext);

  const [confirmingGuardIds, setConfirmingGuardIds] = useState([]);

  // ======================
  // Normalize assigned guards
  // ======================
  const normalizeGuards = useCallback(
    (taskObj) => {
      const prevTask = tasks.find((t) => t._id === taskObj._id);

      const assignedGuards = Array.isArray(taskObj.assignedGuards)
        ? taskObj.assignedGuards.map((g, idx) => {
            if (typeof g === "object") {
              return {
                _id: g._id ?? null,
                fullname: g.fullname ?? { firstname: "-", lastname: "-" },
                phone: g.phone ?? "-",
                rating:
                  g.rating?.average ?? g.rating ?? prevTask?.assignedGuards?.[idx]?.rating ?? 0,
              };
            } else {
              const prevGuard = prevTask?.assignedGuards?.find(
                (pg) => pg._id === g
              );
              return {
                _id: g,
                fullname: prevGuard?.fullname ?? { firstname: "-", lastname: "-" },
                phone: prevGuard?.phone ?? "-",
                rating: prevGuard?.rating ?? 0,
              };
            }
          })
        : [];

      const confirmedGuard =
        taskObj.confirmedGuard && typeof taskObj.confirmedGuard === "object"
          ? taskObj.confirmedGuard
          : prevTask?.confirmedGuard || null;

      return { ...taskObj, assignedGuards, confirmedGuard };
    },
    [tasks]
  );

  // ======================
  // SOCKET LISTENER
  // ======================
  useEffect(() => {
    if (!socket || !task?._id) return;

    const handleRequestUpdated = ({ request }) => {
      if (!request?._id || request._id !== task._id) return;

      const normalizedTask = normalizeGuards(request);

      setTasks((prev) =>
        prev.map((t) => (t._id === normalizedTask._id ? normalizedTask : t))
      );

      setSelectedTask((prev) =>
        prev?._id === normalizedTask._id ? normalizedTask : prev
      );

      const confirmedId = normalizedTask.confirmedGuard?._id?.toString();
      if (confirmedId) {
        setConfirmingGuardIds((prev) => prev.filter((id) => id !== confirmedId));
      }
    };

    socket.on("client:requestUpdated", handleRequestUpdated);
    return () => socket.off("client:requestUpdated", handleRequestUpdated);
  }, [socket, task?._id, normalizeGuards, setTasks, setSelectedTask]);

  if (!task) return null;

  // Always read the latest version of the task from context
  const currentTask =
    tasks.find((t) => t._id === task._id) || task;
  const normalizedTask = normalizeGuards(currentTask);

  const assignedGuards = normalizedTask.assignedGuards;
  const confirmedGuardId = normalizedTask.confirmedGuard?._id?.toString() || null;

  const priority = normalizedTask.priority || "low";
  const status = normalizedTask.status || "pending";
  const days = normalizedTask.days ?? 0;
  const shift = normalizedTask.shift || "Not specified";

  const priorityColor = {
    high: "bg-red-500/30 text-red-400",
    medium: "bg-yellow-500/20 text-yellow-400",
    low: "bg-green-500/20 text-green-400",
  }[priority] || "bg-gray-500/20 text-gray-400";

  const statusColor = {
    pending: "bg-yellow-500/20 text-yellow-400",
    assigned: "bg-cyan-500/20 text-cyan-400",
    ongoing: "bg-emerald-500/20 text-emerald-400",
    completed: "bg-purple-500/20 text-purple-400",
  }[status] || "bg-gray-500/20 text-gray-400";

  // ======================
  // Confirm guard
  // ======================
  const handleConfirm = (guard) => {
    const guardIdStr = guard?._id?.toString();
    if (!client?._id || !task?._id || !guardIdStr) return;

    setConfirmingGuardIds((prev) => [...prev, guardIdStr]);

    confirmGuardRequest({
      clientId: client._id,
      requestId: task._id,
      guardId: guardIdStr,
      accepted: true,
    });

    // Optimistic UI update
    const updatedTask = {
      ...normalizedTask,
      confirmedGuard: guard,
      status: "in_progress",
      assignedGuards: normalizedTask.assignedGuards.map((g) =>
        g._id === guard._id ? { ...g, rating: g.rating } : g
      ),
    };

    setTasks((prev) =>
      prev.map((t) => (t._id === task._id ? updatedTask : t))
    );
    setSelectedTask(updatedTask);
  };

  return (
    <div className="fixed inset-0 z-[90] flex justify-end">
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
      />
      <div className="relative h-full w-full max-w-xl overflow-auto border-l border-white/10 bg-[#070A12] shadow-2xl shadow-black/60 flex flex-col">
        <div className="flex items-center justify-between border-b border-white/10 p-5">
          <div>
            <h2 className="text-xl font-bold text-white">
              {normalizedTask.location || "Task Details"}
            </h2>
            <div className="mt-1 flex items-center gap-2">
              <span
                className={`text-xs font-semibold px-2 py-1 rounded-full ${statusColor} uppercase`}
              >
                {status}
              </span>
              <span
                className={`text-xs font-semibold px-2 py-1 rounded-full ${priorityColor} uppercase`}
              >
                {priority} priority
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="grid h-10 w-10 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/70 transition hover:bg-white/10"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-6 p-5 flex-1">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <MapPin size={18} className="text-cyan-400" />
              {normalizedTask.location || "Unknown Location"}
            </h3>
            <p className="mt-2 text-sm text-white/60">
              {normalizedTask.description || "No description provided"}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <InfoRow icon={Calendar} label="Days" value={`${days} day(s)`} />
            <InfoRow icon={Clock} label="Shift" value={shift} />
            <InfoRow
              icon={AlertTriangle}
              label="Priority"
              value={priority.toUpperCase()}
            />
            <InfoRow
              icon={CheckCircle2}
              label="Status"
              value={status.toUpperCase()}
            />
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-5 space-y-4">
            <p className="text-xs font-semibold text-white/50">Accepted Guards</p>

            {assignedGuards.length > 0 ? (
              assignedGuards.map((guard, index) => {
                const key = guard._id || `guard-${index}`;
                const guardIdStr = guard._id?.toString();
                const isConfirmed = confirmedGuardId === guardIdStr;
                const isConfirming = guardIdStr
                  ? confirmingGuardIds.includes(guardIdStr)
                  : false;

                return (
                  <div
                    key={key}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 p-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {guard.fullname?.firstname} {guard.fullname?.lastname}
                      </p>
                      <p className="text-xs text-white/50">
                        Rating:{" "}
                        {typeof guard.rating === "object"
                          ? guard.rating.average
                          : guard.rating}{" "}
                        ⭐ | Phone: {guard.phone}
                      </p>
                    </div>

                    {isConfirmed ? (
                      <span className="text-xs text-emerald-400 font-semibold">
                        Confirmed
                      </span>
                    ) : (
                      <button
                        onClick={() => guardIdStr && handleConfirm(guard)}
                        disabled={!guardIdStr || isConfirming}
                        className="px-3 py-2 text-xs bg-cyan-500/10 text-cyan-200 rounded-xl"
                      >
                        {isConfirming ? "Confirming..." : "Confirm"}
                      </button>
                    )}
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-white/60 italic">
                No guards have accepted yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
      <div className="flex items-center gap-3">
        <Icon size={16} />
        <div>
          <p className="text-xs text-white/50">{label}</p>
          <p className="text-sm font-semibold text-white">{value}</p>
        </div>
      </div>
    </div>
  );
}