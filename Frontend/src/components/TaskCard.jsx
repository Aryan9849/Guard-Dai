import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Clock } from "lucide-react";

const TaskCard = ({ _id, client, title, location, status, countdown, priority }) => {
  const navigate = useNavigate();
  const [timeLeft, setTimeLeft] = useState(countdown);

  const statusColors = {
    pending: "from-yellow-400 to-yellow-500 text-yellow-900",
    "in-progress": "from-blue-400 to-blue-500 text-blue-900",
    completed: "from-green-400 to-green-500 text-green-900",
    issue: "from-red-400 to-red-500 text-red-900",
  };

  const priorityColors = {
    HIGH: "bg-red-500 text-white",
    MEDIUM: "bg-orange-400 text-white",
    LOW: "bg-green-400 text-white",
  };

  // Countdown timer logic (if countdown is a number in minutes)
  useEffect(() => {
    if (!countdown) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (!prev) return null;
        const [min, sec] = prev.split(":").map(Number);
        let totalSec = min * 60 + sec - 1;
        if (totalSec <= 0) {
          clearInterval(timer);
          return "00:00";
        }
        const newMin = Math.floor(totalSec / 60)
          .toString()
          .padStart(2, "0");
        const newSec = (totalSec % 60).toString().padStart(2, "0");
        return `${newMin}:${newSec}`;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown]);

  const clientName = client?.name || "Unknown Client";
  const clientAvatar =
    client?.avatar || "https://russpain.com/wp-content/uploads/2025/12/princesa-leonor-kP7G-U101364033506y3F-1200x1200-Mujer-Hoy.jpg";
  const isOnline = client?.online ?? true;

  return (
    <div
      onClick={() => navigate(`/guard/home/tasks/${_id}`)}
      className="relative group cursor-pointer overflow-hidden rounded-3xl shadow-2xl hover:shadow-4xl transition-all transform hover:scale-[1.03] bg-white"
    >
      {/* HEADER: Client info */}
      <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-indigo-600 to-blue-500 text-white rounded-t-3xl relative">
        <img
          src={clientAvatar}
          alt={clientName}
          className="w-14 h-14 rounded-full border-2 border-white shadow-md object-cover"
        />
        <div>
          <h3 className="font-bold text-lg">{clientName}</h3>
          {isOnline && (
            <span className="inline-block mt-1 w-3 h-3 bg-green-400 rounded-full animate-pulse" />
          )}
        </div>
      </div>

      {/* BODY: Task info */}
      <div className="p-6 space-y-3 relative">
        <h2 className="text-2xl font-semibold text-gray-800">{title}</h2>
        <p className="flex items-center gap-2 text-gray-500">
          <MapPin size={16} /> {location}
        </p>

        {/* Countdown & Status */}
        <div className="flex justify-between items-center mt-4">
          {timeLeft && (
            <div className="flex items-center gap-2 text-sm text-gray-700 font-mono">
              <Clock size={16} />
              <span>{timeLeft}</span>
            </div>
          )}

          <span
            className={`px-3 py-1 rounded-full text-sm font-semibold bg-gradient-to-r ${statusColors[status]}`}
          >
            {status ? status.replace("-", " ").toUpperCase() : "UNKNOWN"}
          </span>
        </div>

        {/* Priority Badge */}
        {priority && (
          <div className="mt-3">
            <span
              className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${priorityColors[priority]} shadow-md`}
            >
              PRIORITY: {priority}
            </span>

            {/* Visual urgency bar */}
            {priority === "HIGH" && (
              <div className="mt-2 h-1 w-full bg-red-200 rounded-full overflow-hidden">
                <div className="h-1 w-full bg-red-500 animate-pulse" />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Hover Glow */}
      <div className="absolute inset-0 -z-10 rounded-3xl bg-gradient-to-r from-indigo-200/20 to-blue-200/20 opacity-0 group-hover:opacity-100 transition-all blur-2xl"></div>
    </div>
  );
};

export default TaskCard;
