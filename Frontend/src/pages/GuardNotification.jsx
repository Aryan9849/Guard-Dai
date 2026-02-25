import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  RiShieldStarLine,
  RiMessage3Line,
  RiUserSettingsLine,
  RiTimeLine,
  RiArrowLeftLine,
} from "react-icons/ri";

import { guardSocket, connectGuardSocket } from "../socket/guardSocket";

import {
  getGuardNotifications,
  addGuardNotification,
  markGuardNotificationRead,
  markAllGuardNotificationsRead,
  clearGuardNotifications,
} from "../utils/guardNotificationStore";

const GuardNotification = () => {
  const navigate = useNavigate();
  const guardId = localStorage.getItem("guardId");

  // Load from store
  const [notifications, setNotifications] = useState(() =>
    getGuardNotifications()
  );

  // SOCKET: listen for new task requests
  useEffect(() => {
    if (!guardId) return;

    connectGuardSocket(guardId);

    const handleNewRequest = (payload) => {
      const request = payload?.request || payload;
      if (!request) return;

      const safeId = request._id || `${Date.now()}-${Math.random()}`;
      const newNotification = {
        id: safeId,
        type: "task",
        title: request.title || `Task at ${request.location || "Unknown"}`,
        message: request.message || request.description || "New task request",
        createdAt: request.createdAt || new Date().toISOString(),
        read: false,
        request,
      };

      // save to store
      addGuardNotification(newNotification);

      // update UI
      setNotifications((prev) => {
        const exists = prev.some((n) => String(n.id) === String(safeId));
        if (exists) return prev;
        return [newNotification, ...prev];
      });
    };

    guardSocket.off("guard:newRequest");
    guardSocket.on("guard:newRequest", handleNewRequest);

    return () => {
      guardSocket.off("guard:newRequest", handleNewRequest);
    };
  }, [guardId]);

  // Read / clear functions
  const markAllAsRead = () => {
    const updated = markAllGuardNotificationsRead();
    setNotifications(updated);
  };

  const markAsRead = (id) => {
    const updated = markGuardNotificationRead(id);
    setNotifications(updated);
  };

  const clearAll = () => {
    clearGuardNotifications();
    setNotifications([]);
  };

  const iconMap = {
    task: <RiShieldStarLine />,
    message: <RiMessage3Line />,
    profile: <RiUserSettingsLine />,
  };

  // Group notifications by time
  const getTimeLabel = (createdAt) => {
    const date = new Date(createdAt || new Date().toISOString());

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    if (date >= today) return "Today";
    if (date >= yesterday) return "Yesterday";
    return "Earlier";
  };

  const grouped = useMemo(() => {
    return {
      Today: notifications.filter(
        (n) => getTimeLabel(n.createdAt) === "Today"
      ),
      Yesterday: notifications.filter(
        (n) => getTimeLabel(n.createdAt) === "Yesterday"
      ),
      Earlier: notifications.filter(
        (n) => getTimeLabel(n.createdAt) === "Earlier"
      ),
    };
  }, [notifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="flex">
      {/* LEFT PANEL */}
      <div className="w-64 h-screen bg-gradient-to-b from-blue-600 to-indigo-700 text-white p-6 fixed top-0 left-0 flex flex-col">
        <div
          onClick={() => navigate("/guard/home")}
          className="flex items-center gap-2 cursor-pointer mb-4 hover:opacity-80 transition"
        >
          <RiArrowLeftLine className="text-sm" />
          <span className="font-medium text-sm text-white">Back</span>
        </div>

        <h2 className="text-2xl font-bold mb-8">Notifications</h2>

        <div className="space-y-4 flex-1">
          <div className="flex justify-between items-center bg-white/20 rounded-xl p-4 shadow-sm hover:bg-white/30 transition">
            <span>Total</span>
            <span className="font-bold">{notifications.length}</span>
          </div>

          <div className="flex justify-between items-center bg-white/10 rounded-xl p-4 shadow-sm hover:bg-white/20 transition">
            <span>Unread</span>
            <span className="font-bold text-yellow-300">{unreadCount}</span>
          </div>
        </div>

        <div className="space-y-3 mt-8">
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="w-full bg-yellow-400 text-gray-900 font-semibold py-2 rounded-xl hover:scale-[1.02] transition shadow-md"
            >
              Mark all read
            </button>
          )}

          <button
            onClick={clearAll}
            className="w-full bg-red-500 text-white font-semibold py-2 rounded-xl hover:scale-[1.02] transition shadow-md"
          >
            Clear all
          </button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="ml-64 flex-1 px-14 py-12 bg-[#f6f8fc]">
        <div className="flex justify-between items-end mb-14">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 tracking-tight">
              Notification Center
            </h1>
            <p className="text-sm text-gray-500 mt-2">
              You have{" "}
              <span className="font-semibold text-blue-600">{unreadCount}</span>{" "}
              unread notifications
            </p>
          </div>
        </div>

        <div className="max-w-5xl space-y-20">
          {Object.entries(grouped).map(([group, items]) =>
            items.length === 0 ? null : (
              <div key={group}>
                <div className="flex items-center gap-4 mb-10">
                  <h2 className="text-xs font-semibold tracking-widest text-gray-500">
                    {group.toUpperCase()}
                  </h2>
                  <div className="flex-1 h-px bg-gradient-to-r from-gray-300 to-transparent" />
                </div>

                <div className="relative space-y-12">
                  <div className="absolute left-6 top-0 bottom-0 w-[2px] bg-gray-200" />

                  {items.map((n) => (
                    <div
                      key={String(n.id)}
                      onClick={() => markAsRead(n.id)}
                      className="relative pl-20 cursor-pointer group"
                    >
                      <div
                        className={`absolute left-0 top-1 w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow transition
                        ${
                          n.read
                            ? "bg-white text-gray-400"
                            : "bg-blue-600 text-white ring-8 ring-blue-600/20"
                        }`}
                      >
                        {iconMap[n.type]}
                      </div>

                      <div
                        className={`rounded-3xl p-7 transition-all duration-300
                        ${
                          n.read
                            ? "bg-white hover:shadow-md"
                            : "bg-white shadow-xl hover:shadow-2xl"
                        }`}
                      >
                        <div className="flex justify-between items-start gap-6">
                          <div className="min-w-0">
                            <h3
                              className={`text-lg truncate ${
                                n.read
                                  ? "font-medium text-gray-800"
                                  : "font-semibold text-gray-900"
                              }`}
                            >
                              {n.title || n.text || "No Title"}
                            </h3>
                            <p className="text-sm text-gray-600 mt-1 max-w-xl line-clamp-2">
                              {n.message || n.text || "No Message"}
                            </p>
                          </div>

                          <div className="flex items-center gap-1 text-xs text-gray-400 shrink-0">
                            <RiTimeLine />
                            {new Date(n.createdAt || n.timestamp).toLocaleTimeString(
                              [],
                              { hour: "2-digit", minute: "2-digit" }
                            )}
                          </div>
                        </div>

                        {!n.read && (
                          <div className="absolute inset-0 -z-10 blur-2xl bg-blue-500/10 rounded-3xl" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          )}

          {notifications.length === 0 && (
            <div className="text-center text-gray-400 italic mt-20">
              No notifications yet...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GuardNotification;
