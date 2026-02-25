import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { FaMapMarkerAlt, FaClock, FaInfoCircle } from "react-icons/fa";

const TaskDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const token = localStorage.getItem("guardToken");

  useEffect(() => {
    const fetchTask = async () => {
      try {
        const { data } = await axios.get(
          `${import.meta.env.VITE_BASE_URL}/guards/tasks/${id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setTask(data.task);
      } catch (err) {
        console.error(err);
        alert("Failed to fetch task");
        navigate("/guard/home/tasks");
      }
    };
    fetchTask();
  }, [id]);

  const handleAction = async (status) => {
    try {
      await axios.patch(
        `${import.meta.env.VITE_BASE_URL}/guards/tasks/${id}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTask({ ...task, status });
      alert(`Task marked as ${status}`);
    } catch (err) {
      console.error(err);
      alert("Failed to update task status");
    }
  };

  if (!task)
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-gray-500 text-lg">Loading task...</p>
      </div>
    );

  // Status colors
  const statusColors = {
    pending: "bg-yellow-200 text-yellow-800",
    inProgress: "bg-blue-200 text-blue-800",
    completed: "bg-green-200 text-green-800",
    issue: "bg-red-200 text-red-800",
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-800">{task.title}</h2>
        <span
          className={`px-4 py-2 rounded-full font-semibold text-sm ${statusColors[task.status]}`}
        >
          {task.status === "inProgress"
            ? "In Progress"
            : task.status.charAt(0).toUpperCase() + task.status.slice(1)}
        </span>
      </div>

      {/* Task Description */}
      <div className="bg-white shadow-md rounded-xl p-6 mb-6">
        <p className="text-gray-700 text-lg">{task.description}</p>
      </div>

      {/* Task Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="flex items-center gap-3 bg-gray-100 p-4 rounded-xl">
          <FaMapMarkerAlt className="text-blue-600" />
          <p>
            <span className="font-semibold">Location:</span> {task.location}
          </p>
        </div>
        <div className="flex items-center gap-3 bg-gray-100 p-4 rounded-xl">
          <FaClock className="text-green-600" />
          <p>
            <span className="font-semibold">Scheduled At:</span>{" "}
            {new Date(task.scheduledAt).toLocaleString()}
          </p>
        </div>
        <div className="flex items-center gap-3 bg-gray-100 p-4 rounded-xl">
          <FaInfoCircle className="text-yellow-600" />
          <p>
            <span className="font-semibold">Priority:</span>{" "}
            {task.priority || "Normal"}
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-4">
        {task.status === "pending" && (
          <button
            onClick={() => handleAction("inProgress")}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition"
          >
            Start Task
          </button>
        )}

        {task.status === "inProgress" && (
          <button
            onClick={() => handleAction("completed")}
            className="bg-green-600 text-white px-6 py-3 rounded-xl hover:bg-green-700 transition"
          >
            Complete Task
          </button>
        )}

        {task.status !== "issue" && (
          <button
            onClick={() => handleAction("issue")}
            className="bg-red-600 text-white px-6 py-3 rounded-xl hover:bg-red-700 transition"
          >
            Mark Issue
          </button>
        )}

        <button
          onClick={() => navigate("/guard/home/tasks")}
          className="bg-gray-400 text-white px-6 py-3 rounded-xl hover:bg-gray-500 transition"
        >
          Back to Tasks
        </button>
      </div>
    </div>
  );
};

export default TaskDetail;
