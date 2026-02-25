// src/pages/GuardHome.jsx
import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import ProfileCard from "../components/ProfileCard";
import { RiShieldStarLine, RiUserLine, RiTimerLine, RiCheckLine } from "react-icons/ri";
import { FaUser, FaDollarSign, FaMapMarkerAlt } from "react-icons/fa";

import { connectGuardSocket, markTaskCompleteSocket, guardSocket } from "../socket/guardSocket";
import { subscribeOngoingTasks, markTaskCompleted, getOngoingTasks } from "../utils/guardTaskStore";

const priorityColor = (priority) => {
  switch ((priority || "medium").toLowerCase()) {
    case "high": return "bg-red-100 text-red-700 shadow-red-200";
    case "medium": return "bg-yellow-100 text-yellow-800 shadow-yellow-200";
    case "low": return "bg-green-100 text-green-700 shadow-green-200";
    default: return "bg-gray-100 text-gray-700 shadow-gray-200";
  }
};

const OngoingTaskCard = ({ task, onView, onComplete }) => {
  const clientLabel = task.clientDetails
    ? `${task.clientDetails.fullname?.firstname || ""} ${task.clientDetails.fullname?.lastname || ""}`
    : `Client #${String(task.client).slice(-4)}`;

  const truncateText = (text, limit = 21) => text?.length > limit ? text.slice(0, limit) + "..." : text || "";

  return (
    <div className="group relative w-full bg-white rounded-[34px] shadow-[0_35px_80px_rgba(0,0,0,0.10)] border border-gray-100 p-7 md:p-8 overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-start mb-6 gap-4">
        <div className="min-w-0">
          <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 truncate">{clientLabel}</h2>
          <p className="text-sm text-gray-500 mt-1">{task.shift?.toUpperCase() || "SHIFT"} Shift</p>
        </div>
        <span className={`shrink-0 px-4 py-2 rounded-full text-sm font-extrabold ${priorityColor(task.priority)}`}>
          {(task.priority || "medium").toUpperCase()}
        </span>
      </div>

      <div className="space-y-4">
        {[ 
          { icon: <FaUser />, text: `${task.guardsNeeded || 1} guard(s) needed`, id: "guards" },
          { icon: <FaDollarSign />, text: `Rs. ${task.pricing?.total || 0}`, id: "pricing" },
          { icon: <FaMapMarkerAlt />, text: truncateText(task.location, 21), id: "location" },
        ].map((item) => (
          <div key={item.id} className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-gray-100 shadow-sm">
            <div className="w-10 h-10 flex items-center justify-center bg-gray-50 border border-gray-100 rounded-xl text-gray-700">{item.icon}</div>
            <span className="text-gray-900 font-bold text-base">{item.text}</span>
          </div>
        ))}
      </div>

      <div className="mt-6 flex gap-3">
        <button
          onClick={() => onView(task)}
          className="flex-1 px-6 py-3 rounded-xl font-bold bg-white border border-gray-200 text-gray-900"
        >
          View
        </button>

        <button
          onClick={() => onComplete(task)}
          className="flex-1 px-6 py-3 rounded-xl font-bold bg-green-500 text-white"
        >
          Mark Complete
        </button>
      </div>
    </div>
  );
};

const GuardHome = () => {
  const guardId = sessionStorage.getItem("guardId");
  const [ongoingTasks, setOngoingTasks] = useState([]);
  const [viewOpen, setViewOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const [guardProfile, setGuardProfile] = useState(null);
  useEffect(() => {
    let guardData = localStorage.getItem("guardProfile");
    if (!guardData) guardData = sessionStorage.getItem("guardData");

    if (guardData) {
      const parsed = JSON.parse(guardData);

      // ✅ Ensure profileImage always has a value (fallback to Pixabay image)
      const profileImage = parsed.profileImage 
        || parsed.documents?.idProof 
        || "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png";

      setGuardProfile({
        fullname: parsed.fullname || { firstname: "Guard", lastname: "" },
        email: parsed.email,
        phone: parsed.phone,
        experience: parsed.experience,
        status: parsed.status,
        profileImage,
        rating: parsed.rating
      });

      // Save to localStorage for future refresh
      localStorage.setItem("guardProfile", JSON.stringify({
        ...parsed,
        profileImage
      }));
    }
  }, []);

  useEffect(() => {
    if (!guardId) return;
    setOngoingTasks(getOngoingTasks(guardId));
  }, [guardId]);

  useEffect(() => {
    if (!guardId) return;
    const unsub = subscribeOngoingTasks(setOngoingTasks, guardId);
    return () => unsub();
  }, [guardId]);

  useEffect(() => {
    if (!guardId) return;
    connectGuardSocket(guardId);

    const handleTaskCompleted = ({ request }) => {
      if (!request?._id) return;
      markTaskCompleted(request._id, guardId);
    };

    guardSocket.on("guard:taskCompletedConfirmed", handleTaskCompleted);
    return () => guardSocket.off("guard:taskCompletedConfirmed", handleTaskCompleted);
  }, [guardId]);

  const handleCompleteTask = (task) => {
    if (!guardId || !task._id) return;
    markTaskCompleteSocket({ guardId, taskId: task._id });
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="ml-64 w-full min-h-screen bg-gray-100">
        <Navbar />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-6">
          <div className="lg:col-span-2 space-y-6">
            {ongoingTasks.length > 0 ? (
              <div>
                <h2 className="text-lg font-bold mb-4">Ongoing Tasks</h2>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  {ongoingTasks.map((task) => (
                    <OngoingTaskCard
                      key={task._id}
                      task={task}
                      onView={(t) => { setSelectedTask(t); setViewOpen(true); }}
                      onComplete={handleCompleteTask}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-gray-400 italic text-center mt-8 col-span-full">
                No ongoing tasks assigned to you...
              </p>
            )}
          </div>

          <div className="lg:col-span-1">
            {guardProfile && <ProfileCard guard={guardProfile} />}
          </div>
        </div>

        {viewOpen && selectedTask && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-6 w-[90%] max-w-xl">
              <h2 className="text-xl font-extrabold mb-2">Request Details</h2>
              <pre className="text-xs bg-gray-100 p-3 rounded-xl overflow-auto max-h-[300px]">
                {JSON.stringify(selectedTask, null, 2)}
              </pre>
              <button
                className="mt-4 px-5 py-2 rounded-xl bg-gray-900 text-white font-bold"
                onClick={() => { setViewOpen(false); setSelectedTask(null); }}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GuardHome;