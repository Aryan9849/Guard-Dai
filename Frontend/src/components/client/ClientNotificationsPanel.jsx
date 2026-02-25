import React from "react";

export default function ClientNotificationsPanel() {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <h2 className="text-lg font-semibold text-white">Notifications</h2>
      <p className="mt-2 text-sm text-white/60">
        All real-time alerts will show here (socket.io).
      </p>
    </div>
  );
}
