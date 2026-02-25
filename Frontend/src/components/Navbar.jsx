// src/components/Navbar.jsx
import React, { useState, useEffect, useMemo } from "react";
import { RiSearchLine, RiNotificationLine } from "react-icons/ri";
import { useNavigate } from "react-router-dom";
import {
  subscribeGuardNotifications,
  markGuardNotificationRead,
  markAllGuardNotificationsRead,
} from "../utils/guardNotificationStore";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  // Subscribe to notifications from the global store
  useEffect(() => {
    const unsub = subscribeGuardNotifications(setNotifications);
    return () => unsub();
  }, []);

  // 🔹 Hardcode guard fullName (optional: can still use localStorage for name if needed)
  const fullName = "Guard User";

  // 🔹 Always use the default profile image
  const profileImg =
    "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png";

  return (
    <div className="relative flex justify-between items-center p-6 bg-white shadow-md sticky top-0 z-50 ml-64">
      {/* Search */}
      <div className="flex items-center bg-gray-100 rounded-lg px-3 py-2 w-80">
        <RiSearchLine className="text-gray-400 mr-2" />
        <input
          type="text"
          placeholder="Search tasks or clients..."
          className="bg-transparent outline-none w-full text-sm"
        />
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-6 relative">
        {/* Notification */}
        <div className="relative">
          <RiNotificationLine
            className="text-2xl text-gray-700 cursor-pointer"
            onClick={() => setOpen((p) => !p)}
          />

          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
              {unreadCount}
            </span>
          )}

          {open && (
            <div className="absolute right-0 mt-4 w-96 rounded-2xl bg-white shadow-2xl border border-gray-100 z-50 overflow-hidden animate-fadeIn">
              {/* Header */}
              <div className="px-5 py-4 flex justify-between items-center bg-gradient-to-r from-blue-600 to-indigo-600">
                <h3 className="text-white font-semibold text-sm">Notifications</h3>
                <button
                  onClick={() => markAllGuardNotificationsRead()}
                  className="text-xs text-blue-100 hover:underline"
                >
                  Mark all read
                </button>
              </div>

              {/* Notification List */}
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 && (
                  <p className="px-5 py-4 text-sm text-gray-400">
                    No notifications yet
                  </p>
                )}

                {notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => {
                      markGuardNotificationRead(n.id);
                      if (n.taskId) {
                        navigate(`/guard/home/tasks/${n.taskId}`);
                        setOpen(false);
                      }
                    }}
                    className={`group px-5 py-4 flex gap-3 items-start cursor-pointer transition
                      ${!n.read ? "bg-gray-100/20" : "hover:bg-gray-50"}`}
                  >
                    {!n.read && (
                      <span className="mt-2 w-2.5 h-2.5 bg-blue-600 rounded-full group-hover:scale-125 transition" />
                    )}
                    <div>
                      <p
                        className={`text-sm font-medium ${
                          !n.read ? "text-gray-900" : "text-gray-700"
                        }`}
                      >
                        {n.text}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(n.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="px-5 py-3 text-center border-t">
                <button
                  onClick={() => {
                    setOpen(false);
                    navigate("/guard/guardNotification");
                  }}
                  className="text-sm text-blue-600 font-medium hover:underline"
                >
                  View all notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="flex items-center gap-2 cursor-pointer">
          <img
            src={profileImg}
            alt="profile"
            className="w-10 h-10 rounded-full border-2 border-blue-500 object-cover"
          />
          <span className="text-gray-700 font-medium text-sm">{fullName}</span>
        </div>
      </div>
    </div>
  );
};

export default Navbar;