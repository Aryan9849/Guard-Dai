// src/components/client/ClientTaskCard.jsx
import React, { useState } from "react";
import {
  Calendar,
  Clock,
  MapPin,
  Shield,
  Users,
  AlertTriangle,
} from "lucide-react";
import TaskDetailsDrawer from "./TaskDetailsDrawer";

function priorityBadge(priority) {
  if (priority === "high") return "bg-red-500/15 text-red-200 border-red-500/20";
  if (priority === "medium") return "bg-yellow-500/15 text-yellow-200 border-yellow-500/20";
  return "bg-emerald-500/15 text-emerald-200 border-emerald-500/20";
}

function statusBadge(status) {
  if (status === "pending") return "bg-white/10 text-white/70 border-white/15";
  if (status === "accepted") return "bg-cyan-500/15 text-cyan-200 border-cyan-500/20";
  if (status === "in_progress") return "bg-blue-500/15 text-blue-200 border-blue-500/20";
  if (status === "completed") return "bg-emerald-500/15 text-emerald-200 border-emerald-500/20";
  return "bg-red-500/15 text-red-200 border-red-500/20";
}

export default function ClientTaskCard({ task, onClick, variant = "grid", onConfirmGuard }) {
  const isList = variant === "list";
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (!task) return null;

  // ===========================
  // NORMALIZE GUARDS
  // ===========================
  const assignedGuards = Array.isArray(task.assignedGuards)
    ? task.assignedGuards.map(g =>
        typeof g === "object"
          ? {
              _id: g._id ?? null,
              fullname: g.fullname ?? { firstname: "-", lastname: "-" },
              phone: g.phone ?? "-",
              rating: g.rating ?? 0,
            }
          : {
              _id: g,
              fullname: { firstname: "-", lastname: "-" },
              phone: "-",
              rating: 0,
            }
      )
    : [];

  const confirmedGuard =
    task.confirmedGuard && typeof task.confirmedGuard === "object"
      ? {
          _id: task.confirmedGuard._id ?? null,
          fullname: task.confirmedGuard.fullname ?? { firstname: "-", lastname: "-" },
          phone: task.confirmedGuard.phone ?? "-",
          rating: task.confirmedGuard.rating ?? 0,
        }
      : null;

  const priority = task.priority || "low";
  const status = task.status || "pending";
  const paymentStatus = task.paymentStatus || "unpaid";
  const location = task.location || "Unknown Location";
  const description = task.description || "No description provided.";
  const days = task.days || 0;
  const shift = task.shift || "Not specified";
  const totalPriceNumber = Number(task.pricing?.total || 0);

  // Special styling for confirmed/in_progress tasks
  const isConfirmed = !!confirmedGuard;
  const cardClasses = isConfirmed
    ? "rounded-3xl border border-cyan-500/30 bg-cyan-600/5 p-5 shadow-xl shadow-black/30 hover:shadow-cyan-500/50"
    : isList
    ? "rounded-3xl border border-white/10 bg-white/5 p-4 hover:bg-white/7"
    : "rounded-3xl border border-white/10 bg-gradient-to-br from-white/6 to-white/2 p-5 shadow-xl shadow-black/30 hover:border-white/20";

  return (
    <>
      <div onClick={onClick} className={`group w-full cursor-pointer text-left transition ${cardClasses}`}>
        {/* TOP */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-2 rounded-2xl border px-3 py-1 text-xs font-semibold ${priorityBadge(priority)}`}>
                <AlertTriangle size={14} />
                {priority.toUpperCase()}
              </span>

              <span className={`inline-flex items-center gap-2 rounded-2xl border px-3 py-1 text-xs font-semibold ${statusBadge(status)}`}>
                {status.toUpperCase()}
              </span>

              <span className={`inline-flex items-center gap-2 rounded-2xl border px-3 py-1 text-xs font-semibold ${
                paymentStatus === "paid" ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-200" : "border-white/15 bg-white/8 text-white/60"
              }`}>
                {paymentStatus === "paid" ? "PAID" : "UNPAID"}
              </span>
            </div>

            <h3 className="mt-3 truncate text-base font-semibold text-white">{location}</h3>
            <p className="mt-1 line-clamp-2 text-sm text-white/60">{description}</p>
          </div>

          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/75 transition group-hover:bg-white/10">
            <Shield size={18} />
          </div>
        </div>

        {/* INFO GRID */}
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-2 text-sm text-white/70">
            <MapPin size={16} className="text-white/40" />
            <span className="truncate">{location}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-white/70">
            <Calendar size={16} className="text-white/40" />
            <span>{days} days</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-white/70">
            <Clock size={16} className="text-white/40" />
            <span>{shift}</span>
          </div>
        </div>

        {/* BOTTOM */}
        <div className="mt-4 flex flex-col gap-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs text-white/45">Total</span>
              <span className="text-lg font-semibold text-white">NPR {totalPriceNumber.toLocaleString()}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Waiting for Guard */}
              {!isConfirmed && assignedGuards.length === 0 && (
                <div className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/60">
                  <Clock size={14} />
                  Waiting for Guard
                </div>
              )}

              {/* Applicants button */}
              {!isConfirmed && assignedGuards.length > 0 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDrawerOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-2xl border border-yellow-500/20 bg-yellow-500/10 px-3 py-2 text-xs text-yellow-200 hover:bg-yellow-500/20 transition"
                >
                  <Users size={14} />
                  {assignedGuards.length} applicant{assignedGuards.length > 1 ? "s" : ""}
                </button>
              )}

              {/* Confirmed Guard */}
              {isConfirmed && (
                <div className="flex flex-col gap-1 rounded-2xl border border-cyan-500/20 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-200">
                  <span className="font-semibold">{confirmedGuard.fullname?.firstname} {confirmedGuard.fullname?.lastname}</span>
                  <span>📞 {confirmedGuard.phone}</span>
                  <span className="text-white/50 text-xs">In Progress</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Drawer */}
      {drawerOpen && (
        <TaskDetailsDrawer
          task={task}
          onClose={() => setDrawerOpen(false)}
          onConfirmGuard={onConfirmGuard}
        />
      )}
    </>
  );
}