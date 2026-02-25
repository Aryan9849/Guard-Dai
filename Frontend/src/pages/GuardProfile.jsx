// src/pages/GuardProfile.jsx
import React, { useEffect, useState, useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapPin,
  Mail,
  Phone,
  Calendar,
  Shield,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import { RiArrowLeftLine } from "react-icons/ri";
import { GuardDataContext } from "../context/GuardContext";

const GuardProfile = () => {
  const navigate = useNavigate();
  const { guard, availableTasks, pendingTasks, ongoingTasks } = useContext(GuardDataContext);
  const [recentTasks, setRecentTasks] = useState([]);

  // =========================
  // Prepare guard profile data
  // =========================
  const profileData = useMemo(() => {
    if (!guard) return null;
    return {
      name: `${guard.fullname?.firstname || "Guard"} ${guard.fullname?.lastname || ""}`,
      email: guard.email || "-",
      phone: guard.phone || "-",
      location: guard.location || "Kathmandu, Nepal",
      experience: guard.experience || 0,
      avatar:
        "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png",
      stats: {
        totalTasks: availableTasks.length + pendingTasks.length + ongoingTasks.length,
        completed: ongoingTasks.filter((t) => t.completed).length,
        pending: pendingTasks.length,
        highPriority: [
          ...availableTasks,
          ...pendingTasks,
          ...ongoingTasks,
        ].filter((t) => (t.priority || "").toLowerCase() === "high").length,
      },
    };
  }, [guard, availableTasks, pendingTasks, ongoingTasks]);

  // =========================
  // Recent tasks (latest 5)
  // =========================
  useEffect(() => {
    const combinedTasks = [
      ...availableTasks.map((t) => ({ ...t, status: "Available" })),
      ...pendingTasks.map((t) => ({ ...t, status: "Pending" })),
      ...ongoingTasks.map((t) => ({
        ...t,
        status: t.completed ? "Completed" : "In Progress",
      })),
    ];
    const sortedTasks = combinedTasks
      .sort((a, b) => new Date(b.createdAt || Date.now()) - new Date(a.createdAt || Date.now()))
      .slice(0, 5); // latest 5
    setRecentTasks(sortedTasks);
  }, [availableTasks, pendingTasks, ongoingTasks]);

  if (!profileData) return null;

  return (
    <div className="min-h-screen bg-gray-50 px-6 py-4 font-sans space-y-10">

      {/* BACK BUTTON */}
      <div
        onClick={() => navigate("/guard/home")}
        className="flex items-center gap-2 cursor-pointer mb-0 hover:opacity-80 transition"
      >
        <RiArrowLeftLine className="text-xl" />
        <span className="font-medium text-sm text-gray-900">Back</span>
      </div>

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">My Profile</h1>
        <button
          onClick={() => navigate("/guard/home/settings")}
          className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-xl transition shadow-lg"
        >
          Settings
        </button>
      </div>

      {/* PROFILE TOP CARD */}
      <div className="relative p-1 rounded-3xl bg-gradient-to-r from-blue-400 to-purple-500 shadow-2xl">
        <div className="bg-white/90 backdrop-blur-md rounded-3xl p-8 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">

          {/* Neon glow circles */}
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-blue-300 opacity-20 rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-purple-400 opacity-20 rounded-full blur-3xl animate-pulse-slow"></div>

          {/* AVATAR */}
          <div className="relative">
            <div className="w-36 h-36 rounded-full p-1 bg-gradient-to-tr from-blue-500 to-purple-500 shadow-lg hover:scale-[1.05] transition transform">
              <img
                src={profileData.avatar}
                alt="Guard Avatar"
                className="w-full h-full object-cover rounded-full border-4 border-white shadow-inner"
              />
            </div>
          </div>

          {/* INFO */}
          <div className="flex-1 space-y-4 z-10">
            <h2 className="text-3xl font-bold text-gray-900">{profileData.name}</h2>
            <p className="text-gray-600 flex items-center gap-2">
              <MapPin size={18} /> {profileData.location}
            </p>
            <p className="text-gray-600 flex items-center gap-2">
              <Mail size={18} /> {profileData.email}
            </p>
            <p className="text-gray-600 flex items-center gap-2">
              <Phone size={18} /> {profileData.phone}
            </p>
            <p className="text-gray-600 flex items-center gap-2">
              <Calendar size={18} /> {profileData.experience} years experience
            </p>
          </div>
        </div>
      </div>

      {/* STATISTICS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white/90 backdrop-blur-md rounded-2xl p-6 shadow-lg flex flex-col items-center text-center hover:scale-[1.03] transition">
          <Shield size={32} className="text-blue-500 mb-2" />
          <p className="font-bold text-lg">{profileData.stats.totalTasks}</p>
          <p className="text-gray-500 text-sm">Total Tasks</p>
        </div>

        <div className="bg-white/90 backdrop-blur-md rounded-2xl p-6 shadow-lg flex flex-col items-center text-center hover:scale-[1.03] transition">
          <CheckCircle size={32} className="text-green-500 mb-2" />
          <p className="font-bold text-lg">{profileData.stats.completed}</p>
          <p className="text-gray-500 text-sm">Completed</p>
        </div>

        <div className="bg-white/90 backdrop-blur-md rounded-2xl p-6 shadow-lg flex flex-col items-center text-center hover:scale-[1.03] transition">
          <AlertTriangle size={32} className="text-yellow-500 mb-2" />
          <p className="font-bold text-lg">{profileData.stats.pending}</p>
          <p className="text-gray-500 text-sm">Pending</p>
        </div>

        <div className="bg-white/90 backdrop-blur-md rounded-2xl p-6 shadow-lg flex flex-col items-center text-center hover:scale-[1.03] transition">
          <AlertTriangle size={32} className="text-red-500 mb-2" />
          <p className="font-bold text-lg">{profileData.stats.highPriority}</p>
          <p className="text-gray-500 text-sm">High Priority</p>
        </div>
      </div>

      {/* TASK SUMMARY TABLE */}
      <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 shadow-lg overflow-x-auto">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Recent Tasks</h3>
        <table className="w-full text-left">
          <thead>
            <tr className="text-gray-600 uppercase text-sm">
              <th className="p-3">Task</th>
              <th className="p-3">Location</th>
              <th className="p-3">Status</th>
              <th className="p-3">Priority</th>
            </tr>
          </thead>
          <tbody>
            {recentTasks.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-3 text-center text-gray-500">
                  No tasks found
                </td>
              </tr>
            ) : (
              recentTasks.map((task, idx) => (
                <tr
                  key={idx}
                  className="border-b border-gray-200 hover:bg-gray-100 transition cursor-pointer"
                >
                  <td className="p-3 font-semibold">{task.title || `Task ${idx + 1}`}</td>
                  <td className="p-3 text-gray-600">{task.location || "-"}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        task.status === "Completed"
                          ? "bg-green-100 text-green-700"
                          : task.status === "Pending"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {task.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-3">{(task.priority || "Medium").toUpperCase()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default GuardProfile;