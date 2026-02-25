// src/components/client/ClientTasksList.jsx
import React from "react";
import ClientTaskCard from "./ClientTaskCard";

export default function ClientTasksList({ tasks = [], onOpenTask, onConfirmGuard }) {
  if (!tasks.length) {
    return (
      <div className="rounded-3xl border border-white/10 bg-white/5 p-10 text-center">
        <p className="text-white/70">No tasks found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task, index) => (
        <ClientTaskCard
          key={`${task._id || task.id}-${index}`}
          task={task}
          variant="list"
          onClick={() => onOpenTask(task)}
          onConfirmGuard={onConfirmGuard} // pass confirm function
        />
      ))}
    </div>
  );
}