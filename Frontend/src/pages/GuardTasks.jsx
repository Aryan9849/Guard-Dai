// src/pages/GuardTasks.jsx
import React, { useState, useEffect, useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { RiArrowLeftLine } from "react-icons/ri";
import { IoSearch } from "react-icons/io5";
import { FiFilter } from "react-icons/fi";
import { HiOutlineBell } from "react-icons/hi";
import { FaUser, FaDollarSign, FaMapMarkerAlt } from "react-icons/fa";

import { GuardDataContext } from "../context/GuardContext";
import { guardSocket } from "../socket/guardSocket";
import { markGuardNotificationRead } from "../utils/guardNotificationStore";
import {
  getAvailableRequests,
  subscribeAvailableRequests,
  getPendingTasks,
  subscribePendingTasks,
  getOngoingTasks,
  subscribeOngoingTasks,
  moveTaskToOngoing,
  moveTaskToPending,
} from "../utils/guardTaskStore";

import GuardViewTaskModal from "../components/GuardViewTaskModal";

// ========================
// Helper Functions
// ========================
const priorityColor = (priority) => {
  switch ((priority || "medium").toLowerCase()) {
    case "high":
      return "bg-red-100 text-red-700 shadow-red-200";
    case "medium":
      return "bg-yellow-100 text-yellow-800 shadow-yellow-200";
    case "low":
      return "bg-green-100 text-green-700 shadow-green-200";
    default:
      return "bg-gray-100 text-gray-700 shadow-gray-200";
  }
};

const truncateText = (text, limit = 21) => {
  if (!text) return "";
  return text.length > limit ? text.slice(0, limit) + "..." : text;
};

// ========================
// Main Component
// ========================
const GuardTasks = () => {
  const navigate = useNavigate();
  const { guard, isVerified } = useContext(GuardDataContext);

  const [availableTasks, setAvailableTasks] = useState([]);
  const [pendingTasks, setPendingTasks] = useState([]);
  const [ongoingTasks, setOngoingTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [viewTask, setViewTask] = useState(null);

  // ========================
  // Fetch & Subscribe Tasks
  // ========================
  useEffect(() => {
    if (!guard?._id) return;

    // Initialize tasks safely
    setAvailableTasks(getAvailableRequests(guard._id) || []);
    setPendingTasks(getPendingTasks(guard._id) || []);
    setOngoingTasks(getOngoingTasks(guard._id) || []);

    const unsubAvailable = subscribeAvailableRequests(
      (data) => setAvailableTasks(data || []),
      guard._id
    );
    const unsubPending = subscribePendingTasks(
      (data) => setPendingTasks(data || []),
      guard._id
    );
    const unsubOngoing = subscribeOngoingTasks(
      (data) => setOngoingTasks(data || []),
      guard._id
    );

    // ------------------------
    // Socket Event: New Task
    // ------------------------
    const handleNewRequest = (data) => {
      const newTask = { ...data?.request, __type: "available" };
      if (!newTask || !newTask._id) return;
      setAvailableTasks((prev) =>
        prev.some((t) => t._id === newTask._id) ? prev : [newTask, ...prev]
      );
    };

    // ------------------------
    // Socket Event: Task Accepted
    // ------------------------
    const handleRequestAccepted = (data) => {
      const task = data?.request;
      if (!task || !guard?._id) return;
      if (task.confirmedGuard !== guard._id) return;

      const updatedTask = { ...task, __type: "ongoing" };

      setPendingTasks((prev) =>
        prev.filter((t) => (t._id || t.id) !== (updatedTask._id || updatedTask.id))
      );

      setOngoingTasks((prev) => {
        const exists = prev.some(
          (t) => (t._id || t.id) === (updatedTask._id || updatedTask.id)
        );
        if (exists) {
          return prev.map((t) =>
            (t._id || t.id) === (updatedTask._id || updatedTask.id)
              ? updatedTask
              : t
          );
        }
        return [updatedTask, ...prev];
      });
    };

    guardSocket.on("guard:newRequest", handleNewRequest);
    guardSocket.on("guard:requestAccepted", handleRequestAccepted);

    return () => {
      unsubAvailable();
      unsubPending();
      unsubOngoing();
      guardSocket.off("guard:newRequest", handleNewRequest);
      guardSocket.off("guard:requestAccepted", handleRequestAccepted);
    };
  }, [guard?._id]);

  // ========================
  // Accept Task Handler
  // ========================
  const acceptTask = (task) => {
    if (!task || !guard?._id || !isVerified) return;

    const taskId = task._id || task.id;

    // Emit socket
    guardSocket.emit("guard:acceptRequest", {
      guardId: guard._id,
      requestId: taskId,
    });

    // Mark notification read
    markGuardNotificationRead(taskId);

    // Move task through Available → Pending → Ongoing
    moveTaskToPending(taskId, guard._id); // step 1: pending
    moveTaskToOngoing(taskId, guard._id); // step 2: ongoing (store handles multi-tab sync)

    // Update local UI instantly
    setAvailableTasks((prev) => prev.filter((t) => (t._id || t.id) !== taskId));
    setPendingTasks((prev) =>
      [...prev, { ...task, __type: "pending" }].filter((t, i, arr) =>
        arr.findIndex((x) => (x._id || x.id) === (t._id || t.id)) === i
      )
    );
  };

  // ========================
  // Combine All Tasks
  // ========================
  const allTasks = useMemo(() => {
    const combined = [
      ...(availableTasks || []).map((t) => ({ ...t, __type: "available" })),
      ...(pendingTasks || []).map((t) => ({ ...t, __type: "pending" })),
      ...(ongoingTasks || []).map((t) => ({ ...t, __type: "ongoing" })),
    ];
    const seen = new Set();
    return combined.filter((t) => {
      const key = `${t._id || t.id}-${t.__type}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [availableTasks, pendingTasks, ongoingTasks]);

  // ========================
  // Filter + Search
  // ========================
  const filteredTasks = useMemo(() => {
    let list = [...allTasks];

    if (filter !== "all") {
      list = list.filter(
        (t) => (t.priority || "").toLowerCase() === filter.toLowerCase()
      );
    }

    if (search.trim()) {
      const s = search.toLowerCase();
      list = list.filter((t) => {
        const clientLabel = t.clientDetails
          ? `${t.clientDetails.fullname?.firstname || ""} ${
              t.clientDetails.fullname?.lastname || ""
            }`
          : `Client #${String(t.client).slice(-4)}`;
        return (
          clientLabel.toLowerCase().includes(s) ||
          (t.location || "").toLowerCase().includes(s) ||
          (t.shift || "").toLowerCase().includes(s) ||
          (t.priority || "").toLowerCase().includes(s)
        );
      });
    }

    return list;
  }, [allTasks, search, filter]);

  const filteredAvailable = filteredTasks.filter((t) => t.__type === "available");
  const filteredPending = filteredTasks.filter((t) => t.__type === "pending");
  const filteredOngoing = filteredTasks.filter((t) => t.__type === "ongoing");

  // ========================
  // Stats
  // ========================
  const totalTasks = allTasks.length;
  const highPriority = allTasks.filter(
    (t) => (t.priority || "").toLowerCase() === "high"
  ).length;
  const availableNow = availableTasks.length;

  // ========================
  // Task Card Component
  // ========================
  const TaskCard = ({ task, type }) => {
    const clientLabel = task.clientDetails
      ? `${task.clientDetails.fullname?.firstname || ""} ${
          task.clientDetails.fullname?.lastname || ""
        }`
      : "Client";

    return (
      <div className="group relative w-full bg-white rounded-[34px] shadow-[0_35px_80px_rgba(0,0,0,0.10)] border border-gray-100 p-7 md:p-8 overflow-hidden hover:shadow-[0_50px_110px_rgba(0,0,0,0.16)] transition-all duration-300 flex flex-col justify-between">
        {/* Glow circles */}
        <div className="absolute -top-12 -left-12 w-28 h-28 bg-gradient-to-br from-purple-300 via-pink-300 to-indigo-300 rounded-full opacity-20 rotate-12 blur-[1px]" />
        <div className="absolute -bottom-14 -right-14 w-28 h-28 bg-gradient-to-br from-yellow-200 via-red-200 to-pink-200 rounded-full opacity-20 rotate-45 blur-[1px]" />

        {/* Header */}
        <div className="flex justify-between items-start mb-6 relative z-10 gap-4">
          <div className="min-w-0">
            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 leading-tight truncate">
              {clientLabel}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {task.shift?.toUpperCase?.() || "SHIFT"} Shift
            </p>
          </div>
          <span
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-extrabold ${priorityColor(
              task.priority
            )}`}
          >
            {(task.priority || "medium").toUpperCase()}
          </span>
        </div>

        {/* Info blocks */}
        <div className="space-y-4 relative z-10">
          {[
            {
              icon: <FaUser />,
              text: `${task.guardsNeeded || 1} guard(s) needed`,
              color: "from-indigo-100 via-indigo-200",
              id: "guards",
            },
            {
              icon: <FaDollarSign />,
              text: `Rs. ${task.pricing?.total || 0}`,
              color: "from-yellow-300 via-yellow-400",
              id: "pricing",
            },
            {
              icon: <FaMapMarkerAlt />,
              text: truncateText(task.location, 21),
              color: "from-purple-100 via-purple-200",
              id: "location",
            },
          ].map((item) => (
            <div
              key={item.id}
              className="relative flex items-center gap-4 p-4 md:p-5 rounded-3xl bg-white border border-gray-100 shadow-inner hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
            >
              <div
                className={`w-3 h-3 rounded-full bg-gradient-to-br ${item.color} absolute -top-2 -left-2 shadow-lg animate-pulse`}
              />
              <div className="w-10 h-10 flex items-center justify-center bg-gray-50 border border-gray-100 rounded-2xl text-gray-700 shadow-sm">
                {item.icon}
              </div>
              <span className="text-gray-900 font-bold text-base md:text-lg">
                {item.text}
              </span>
            </div>
          ))}
        </div>

        {/* Footer Buttons */}
        <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-3 relative z-10">
          <button
            onClick={() => setViewTask(task)}
            className="flex-1 px-6 py-3 rounded-[28px] font-extrabold bg-white border border-gray-200 text-gray-900 shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5"
          >
            View
          </button>

          {type === "available" && (
            <div className="flex-1 flex flex-col">
              <button
                onClick={() => acceptTask(task)}
                disabled={!guard?._id || !isVerified}
                className={`flex-1 relative px-6 py-3 rounded-[28px] font-extrabold transition-all duration-300 transform ${
                  !guard?._id || !isVerified
                    ? "bg-gray-200 text-gray-500 cursor-not-allowed opacity-50"
                    : "bg-gradient-to-r from-purple-600 via-pink-500 to-indigo-500 text-white shadow-2xl hover:shadow-[0_30px_80px_rgba(124,58,237,0.35)] hover:-translate-y-1 hover:scale-[1.02]"
                }`}
              >
                Accept
              </button>
              {!isVerified && (
                <p className="text-red-600 text-xs mt-1">
                  Police verification pending. Cannot accept tasks.
                </p>
              )}
            </div>
          )}

          {type === "pending" && (
            <button className="flex-1 px-6 py-3 rounded-[28px] font-extrabold bg-yellow-50 border border-yellow-100 text-yellow-900 shadow-sm cursor-not-allowed">
              Waiting for confirmation
            </button>
          )}

          {type === "ongoing" && (
            <button
              className={`flex-1 px-6 py-3 rounded-[28px] font-extrabold shadow-sm cursor-not-allowed ${
                task.completed
                  ? "bg-green-50 border border-green-100 text-green-800"
                  : "bg-gray-50 border border-gray-100 text-gray-700"
              }`}
            >
              {task.completed ? "Completed" : "In Progress"}
            </button>
          )}
        </div>
      </div>
    );
  };

  // ========================
  // JSX Return
  // ========================
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 via-white to-gray-100">
      {/* TOP HEADER */}
      <div className="sticky top-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div
              onClick={() => navigate("/guard/home")}
              className="inline-flex items-center gap-2 cursor-pointer hover:scale-[1.02] transition-transform"
            >
              <RiArrowLeftLine className="text-2xl text-gray-700" />
              <span className="text-base font-bold text-gray-700">Back</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-gray-900 mt-2">
              Guard Tasks
            </h1>
            <p className="text-gray-500 mt-1 text-sm md:text-base">
              Accept jobs fast. Stay sharp. Stay ready.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative w-full md:w-[340px]">
              <IoSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by client, location, shift, priority..."
                className="w-full pl-11 pr-4 py-3 rounded-2xl border border-gray-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all"
              />
            </div>
            <button className="w-12 h-12 rounded-2xl bg-white border border-gray-200 shadow-sm hover:shadow-md transition-all grid place-items-center">
              <HiOutlineBell className="text-2xl text-gray-700" />
            </button>
            <div className="relative">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="appearance-none pl-4 pr-10 py-3 rounded-2xl bg-white border border-gray-200 shadow-sm hover:shadow-md transition-all font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400"
              >
                <option value="all">All</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              <FiFilter className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* STATS */}
      <div className="max-w-7xl mx-auto px-5 md:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
        {[
          { title: "Total Tasks", value: totalTasks, glow: "from-purple-200 via-pink-200 to-indigo-200" },
          { title: "High Priority", value: highPriority, glow: "from-red-200 via-orange-200 to-yellow-200" },
          { title: "Available Now", value: availableNow, glow: "from-green-200 via-emerald-200 to-teal-200" },
        ].map((s, i) => (
          <div key={i} className="relative overflow-hidden rounded-[30px] bg-white border border-gray-100 shadow-[0_25px_70px_rgba(0,0,0,0.07)] p-6">
            <div className={`absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br ${s.glow} opacity-40 blur-2xl`} />
            <p className="text-gray-500 font-semibold">{s.title}</p>
            <p className="text-4xl font-black text-gray-900 mt-2">{s.value}</p>
            <p className="text-sm text-gray-400 mt-2">Live updated tasks dashboard</p>
          </div>
        ))}
      </div>

      {/* TASK CARDS */}
      <div className="max-w-7xl mx-auto px-5 md:px-8 py-10 space-y-12">
        {["Available Now", "Pending Confirmation", "Ongoing Tasks"].map((section, idx) => {
          const tasks = section === "Available Now"
            ? filteredAvailable
            : section === "Pending Confirmation"
              ? filteredPending
              : filteredOngoing;

          if (!tasks.length) return null;

          return (
            <div key={idx} className="space-y-6">
              <div className="flex items-end justify-between gap-4">
                <h3 className="text-2xl font-black text-gray-900">{section}</h3>
                <span className="text-sm text-gray-500 font-semibold">{tasks.length} task(s)</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                {tasks.map((task, index) => (
                  <TaskCard
                    key={`${task._id || task.id}-${task.__type}-${index}`}
                    task={task}
                    type={task.__type}
                  />
                ))}
              </div>
            </div>
          );
        })}

        {filteredTasks.length === 0 && (
          <div className="bg-white border border-gray-100 rounded-[34px] shadow-[0_25px_70px_rgba(0,0,0,0.08)] p-10 text-center">
            <h2 className="text-2xl font-black text-gray-900">No tasks found</h2>
            <p className="text-gray-500 mt-2">Try changing filters or search keywords.</p>
          </div>
        )}
      </div>

      {/* VIEW TASK MODAL */}
      {viewTask && <GuardViewTaskModal task={viewTask} onClose={() => setViewTask(null)} />}

      {/* FOOTER */}
      <div className="py-10 text-center text-gray-400 text-sm">
        © 2026 Guard Tasks Dashboard • Built for speed and clarity.
      </div>
    </div>
  );
};

export default GuardTasks;
