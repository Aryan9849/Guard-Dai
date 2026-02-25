// src/components/client/ClientRequestCard.jsx
import React, { useState } from "react";
import {
  FaMapMarkerAlt,
  FaUserShield,
  FaCalendarAlt,
  FaStar,
  FaCheckCircle,
} from "react-icons/fa";
import { MdNightlightRound } from "react-icons/md";

export default function ClientRequestCard({ request, onConfirm }) {
  const [expanded, setExpanded] = useState(false);

  // Applicants that are pending
  const pending = request.applications?.filter((a) => a.status === "pending") || [];
  // Guards who accepted but not confirmed
  const accepted = request.acceptedGuards || [];
  // Confirmed/assigned guard
  const confirmed = request.confirmedGuard || null;

  const truncatedLocation = (location) =>
    location?.length > 30 ? location.slice(0, 30) + "..." : location;

  const getStatusColor = () => {
    if (request.status === "open") return "bg-emerald-500";
    if (request.status === "assigned") return "bg-blue-500";
    return "bg-gray-400";
  };

  const getPriorityStyle = () => {
    if (request.priority === "high")
      return "bg-red-100 text-red-600 border-red-200";
    if (request.priority === "medium")
      return "bg-yellow-100 text-yellow-700 border-yellow-200";
    return "bg-blue-100 text-blue-600 border-blue-200";
  };

  const handleConfirm = (guardId) => {
    if (onConfirm) onConfirm(request._id, guardId);
    setExpanded(false);
  };

  return (
    <div className="relative bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/40 overflow-hidden transition hover:-translate-y-2 hover:shadow-3xl">
      <div className={`absolute left-0 top-0 h-full w-2 ${getStatusColor()}`} />

      <div className="p-10 ml-5">
        {/* HEADER */}
        <div className="flex justify-between items-start mb-5">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
              {request.clientDetails?.fullname?.first}{" "}
              {request.clientDetails?.fullname?.last} - {request.title}
            </h2>
            <p className="text-gray-600 text-sm">{request.clientDetails?.email}</p>
          </div>
          <div
            className={`px-4 py-1 rounded-full text-sm font-semibold capitalize border ${getPriorityStyle()}`}
          >
            {request.priority}
          </div>
        </div>

        {/* LOCATION */}
        <div className="flex items-center gap-2 text-gray-700 font-medium mb-3">
          <FaMapMarkerAlt className="text-gray-500" />
          <span>{truncatedLocation(request.location)}</span>
        </div>

        {/* DESCRIPTION */}
        <p className="text-gray-700 text-sm mb-6 line-clamp-2 leading-relaxed">
          {request.description}
        </p>

        {/* META CHIPS */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="flex items-center gap-2 px-4 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium">
            <FaCalendarAlt />
            {request.days} Day{request.days > 1 && "s"}
          </div>
          <div className="flex items-center gap-2 px-4 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium capitalize">
            <MdNightlightRound />
            {request.shift}
          </div>
          <div className="flex items-center gap-2 px-4 py-1 bg-teal-100 text-teal-700 rounded-full text-sm font-medium">
            <FaUserShield />
            {request.guardsNeeded} Guard{request.guardsNeeded > 1 && "s"}
          </div>
        </div>

        {/* EARNINGS BOX */}
        <div className="flex justify-between items-center bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-2xl p-5 shadow-lg mb-6 transition-all duration-500 group-hover:scale-[1.02]">
          <div>
            <p className="text-xs opacity-80 uppercase tracking-wider">Total Earnings</p>
            <h3 className="text-3xl font-extrabold">Rs {request.pricing?.total}</h3>
          </div>
          <div className="text-right text-xs opacity-80">
            <p>Base: Rs {request.pricing?.basePerDay}/day</p>
            <p>Multiplier: {request.pricing?.multiplier}x</p>
          </div>
        </div>

        {/* FOOTER / ACTIONS */}
        {request.status === "open" && (
          <div className="flex justify-between items-center mb-4">
            <p className="text-xs text-gray-500">
              Start: {new Date(request.startDate).toLocaleDateString()}
            </p>
            {pending.length > 0 && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="px-6 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 transition font-medium"
              >
                {expanded ? "Hide Applicants" : `Review Applicants (${pending.length})`}
              </button>
            )}
          </div>
        )}

        {/* EXPANDABLE APPLICANTS */}
        {request.status === "open" && expanded && pending.length > 0 && (
          <div className="mt-4 flex flex-col gap-4 max-h-[400px] overflow-y-auto w-full">
            {pending.map((guard) => (
              <div
                key={guard.guardId}
                className="flex justify-between items-center bg-gray-900 rounded-2xl p-5 w-full transition hover:shadow-xl hover:scale-100"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 text-lg font-semibold text-white truncate">
                    <FaUserShield className="text-emerald-400 animate-pulse" />
                    {guard.name}
                  </div>
                  <div className="text-gray-300 text-sm mt-1 flex gap-4 flex-wrap">
                    <span>
                      <FaStar className="inline mr-1 text-yellow-400" />
                      {guard.rating || 0}
                    </span>
                    <span>{guard.experience || "0 yrs"} experience</span>
                  </div>
                </div>
                <button
                  onClick={() => handleConfirm(guard.guardId)}
                  className="ml-4 bg-gradient-to-r from-green-500 to-teal-400 px-5 py-2 rounded-2xl font-bold text-black shadow-lg hover:scale-105 transition transform duration-300 flex-shrink-0"
                >
                  Confirm
                </button>
              </div>
            ))}
          </div>
        )}

        {/* ACCEPTED GUARDS DISPLAY */}
        {accepted.length > 0 && request.status === "open" && (
          <div className="mt-6 flex flex-col gap-3">
            {accepted.map((guard) => (
              <div
                key={guard._id}
                className="flex justify-between items-center bg-blue-500/10 border border-blue-500 rounded-2xl p-4 shadow-inner"
              >
                <p className="text-blue-600 font-medium">{guard.name} (Accepted)</p>
                <FaCheckCircle className="text-blue-500" />
              </div>
            ))}
          </div>
        )}

        {/* CONFIRMED GUARD DISPLAY */}
        {confirmed && (
          <div className="mt-10 bg-green-500/10 border border-green-500 rounded-2xl p-6 flex justify-between items-center shadow-lg relative overflow-hidden group transition hover:scale-[1.02]">
            <div>
              <p className="text-green-500 text-sm font-semibold">Assigned Guard</p>
              <p className="text-green-900 text-2xl font-bold mt-1">{confirmed.name}</p>
            </div>
            <FaCheckCircle className="text-green-500 text-4xl animate-pulse" />
          </div>
        )}
      </div>
    </div>
  );
}