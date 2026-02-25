// src/components/client/ClientTasksGrid.jsx
import React from "react";
import ClientTaskCard from "./ClientTaskCard";

export default function ClientTasksGrid({ tasks = [], onOpenTask, onConfirmGuard }) {
  if (!tasks.length) {
    return (
      <div className="rounded-3xl border border-white/10 bg-white/5 p-10 text-center">
        <p className="text-white/70">No tasks found.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {tasks.map((task, index) => (
        <ClientTaskCard
          key={`${task._id || task.id}-${index}`}
          task={task}
          onClick={() => onOpenTask(task)}
          onConfirmGuard={(guardId) => {
            if (onConfirmGuard) onConfirmGuard(task._id, guardId);
          }}
        />
      ))}
    </div>
  );
}