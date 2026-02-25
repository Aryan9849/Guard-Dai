// src/pages/GuardSetting.jsx
import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Phone, MapPin, Lock, Shield, LogOut, Calendar } from "lucide-react";
import { RiArrowLeftLine } from "react-icons/ri";
import { GuardDataContext } from "../context/GuardContext";

const GuardSetting = () => {
  const navigate = useNavigate();
  const { guard, handleLogout, setGuard } = useContext(GuardDataContext);

  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  // Initialize from guard context or sessionStorage
  useEffect(() => {
    if (guard) {
      setNotifications(guard.notifications ?? true);
      const savedDarkMode = guard.darkMode ?? sessionStorage.getItem("darkMode") === "true";
      setDarkMode(savedDarkMode);
      applyDarkMode(savedDarkMode);
    }
  }, [guard]);

  const applyDarkMode = (value) => {
    if (value) {
      document.body.classList.add("dark");
    } else {
      document.body.classList.remove("dark");
    }
  };

  const handleToggleDarkMode = () => {
    setDarkMode((prev) => {
      const newValue = !prev;
      applyDarkMode(newValue);

      // Save to guard context
      if (guard) {
        setGuard({
          ...guard,
          darkMode: newValue,
        });
      }

      // Persist in sessionStorage
      sessionStorage.setItem("darkMode", newValue);
      return newValue;
    });
  };

  const handleToggleNotifications = () => {
    setNotifications((prev) => !prev);
  };

  const handleSignOut = () => {
    handleLogout();
    navigate("/guard/login");
  };

  if (!guard) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black text-white px-6 py-8 space-y-10 transition-colors duration-300">

      {/* BACK BUTTON */}
      <div
        onClick={() => navigate("/guard/home")}
        className="flex items-center gap-2 cursor-pointer mb-6 hover:opacity-80 transition"
      >
        <RiArrowLeftLine className="text-xl" />
        <span className="font-medium text-gray-200">Back</span>
      </div>

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-extrabold tracking-wide">Settings</h1>
        <span className="flex items-center gap-2 text-green-400 text-sm">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
          ACTIVE
        </span>
      </div>

      {/* ACCOUNT INFO */}
      <div className="rounded-3xl p-[2px] bg-gradient-to-r from-red-600 to-orange-500 shadow-2xl">
        <div className="bg-gray-950 dark:bg-gray-800 rounded-3xl p-8 space-y-6 transition-colors duration-300">
          <h2 className="text-xl font-bold tracking-wide">Account Information</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Mail className="text-red-500" />
              <div>
                <p className="text-gray-400 text-sm">Email</p>
                <p>{guard.email || "-"}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Phone className="text-red-500" />
              <div>
                <p className="text-gray-400 text-sm">Phone</p>
                <p>{guard.phone || "-"}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <MapPin className="text-red-500" />
              <div>
                <p className="text-gray-400 text-sm">Address</p>
                <p>{guard.location || "Kathmandu, Nepal"}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECURITY */}
      <div className="rounded-3xl p-[2px] bg-gradient-to-r from-red-600 to-orange-500 shadow-2xl">
        <div className="bg-gray-950 dark:bg-gray-800 rounded-3xl p-8 space-y-6 transition-colors duration-300">
          <h2 className="text-xl font-bold tracking-wide">Security</h2>
          <div className="space-y-4">

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Lock className="text-red-500" />
                <p>Change Password</p>
              </div>
              <button className="text-sm text-green-400 hover:underline">
                Update
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Shield className="text-red-500" />
                <p>Two-Factor Authentication</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={notifications}
                  onChange={handleToggleNotifications}
                />
                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-red-500 rounded-full peer peer-checked:bg-red-500 transition-all duration-300"></div>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* PREFERENCES */}
      <div className="rounded-3xl p-[2px] bg-gradient-to-r from-red-600 to-orange-500 shadow-2xl">
        <div className="bg-gray-950 dark:bg-gray-800 rounded-3xl p-8 space-y-6 transition-colors duration-300">
          <h2 className="text-xl font-bold tracking-wide">Preferences</h2>
          <div className="space-y-4">

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Calendar className="text-red-500" />
                <p>Shift Calendar</p>
              </div>
              <button className="text-sm text-green-400 hover:underline">
                View
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Lock className="text-red-500" />
                <p>Dark Mode</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={darkMode}
                  onChange={handleToggleDarkMode}
                />
                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-red-500 rounded-full peer peer-checked:bg-red-500 transition-all duration-300"></div>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* LOGOUT */}
      <div className="rounded-3xl p-[2px] bg-gradient-to-r from-red-600 to-orange-500 shadow-2xl">
        <div className="bg-gray-950 dark:bg-gray-800 rounded-3xl p-8 flex items-center justify-between transition-colors duration-300">
          <div className="flex items-center gap-4">
            <LogOut className="text-red-500" />
            <p className="font-semibold">Log Out</p>
          </div>
          <button
            onClick={handleSignOut}
            className="px-6 py-2 bg-red-600 hover:bg-red-700 rounded-xl font-semibold transition"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default GuardSetting;