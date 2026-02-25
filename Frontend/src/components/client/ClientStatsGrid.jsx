// src/components/client/ClientStatsGrid.jsx
import React, { useContext, useMemo } from "react";
import { CheckCircle2, Clock, CreditCard, Shield } from "lucide-react";
import { ClientDataContext } from "../../context/ClientContext";

export default function ClientStatsGrid() {
  const { tasks = [], totalSpent = 0 } = useContext(ClientDataContext);

  const stats = useMemo(() => {
    const activeStatuses = ["pending", "accepted", "in_progress", "ongoing"];

    const active = tasks.filter((t) => activeStatuses.includes(t.status)).length;

    const pending = tasks.filter((t) => {
      const noConfirmedGuard = !t.confirmedGuard;
      const noAssignedGuards = !t.assignedGuards || t.assignedGuards.length === 0;
      return noConfirmedGuard && noAssignedGuards;
    }).length;

    const completed = tasks.filter(
      (t) => t.status === "completed" || t.status === "completed_by_guard"
    ).length;

    // Use totalSpent from context instead of recalculating
    const spent = totalSpent;

    return { active, pending, completed, spent };
  }, [tasks, totalSpent]);

  const cards = [
    {
      label: "Active Requests",
      value: stats.active,
      icon: Shield,
      hint: "Pending, accepted, or in progress",
    },
    {
      label: "Pending",
      value: stats.pending,
      icon: Clock,
      hint: "Waiting for guard assignment",
    },
    {
      label: "Completed",
      value: stats.completed,
      icon: CheckCircle2,
      hint: "Requests successfully finished",
    },
    {
      label: "Total Spent",
      value: `NPR ${stats.spent.toLocaleString()}`,
      icon: CreditCard,
      hint: "Paid tasks total",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <div
            key={c.label}
            className="group relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/6 to-white/2 p-5 shadow-xl shadow-black/30 transition hover:border-white/20"
          >
            <div className="pointer-events-none absolute -top-20 -right-20 h-44 w-44 rounded-full bg-purple-500/10 blur-[70px]" />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-white/55">{c.label}</p>
                <h3 className="mt-1 text-2xl font-semibold text-white">{c.value}</h3>
                <p className="mt-1 text-xs text-white/45">{c.hint}</p>
              </div>

              <div className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/80 transition group-hover:bg-white/10">
                <Icon size={18} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}