// GuardViewTaskModal.jsx
import React from "react";
import {
  FaUser,
  FaDollarSign,
  FaMapMarkerAlt,
  FaEnvelope,
  FaPhone,
} from "react-icons/fa";

export default function GuardViewTaskModal({ task, onClose, onAccept }) {
  if (!task) return null;

  const infoItems = [
    {
      icon: <FaUser className="text-purple-500 text-2xl" />,
      label: "Client",
      value: task.clientDetails
        ? `${task.clientDetails.fullname.firstname} ${task.clientDetails.fullname.lastname}`
        : "Unknown",
    },
    {
      icon: <FaEnvelope className="text-green-500 text-2xl" />,
      label: "Email",
      value: task.clientDetails?.email || "N/A",
    },
    {
      icon: <FaPhone className="text-blue-500 text-2xl" />,
      label: "Phone",
      value: task.clientDetails?.phone || "N/A",
    },
    {
      icon: <FaMapMarkerAlt className="text-pink-500 text-2xl" />,
      label: "Location",
      value: task.location,
    },
  ];

  const taskItems = [
    {
      icon: <FaUser className="text-indigo-500 text-xl" />,
      label: "Guards Needed",
      value: task.guardsNeeded,
    },
    {
      icon: <FaDollarSign className="text-yellow-500 text-xl" />,
      label: "Total Price",
      value: `Rs. ${task.pricing?.total || 0}`,
    },
    {
      icon: <FaMapMarkerAlt className="text-pink-500 text-xl" />,
      label: "Shift",
      value: task.shift,
    },
    {
      icon: <FaDollarSign className="text-purple-500 text-xl" />,
      label: "Days",
      value: task.days,
    },
    {
      icon: <FaMapMarkerAlt className="text-red-500 text-xl" />,
      label: "Priority",
      value: task.priority,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose} // ✅ CLICK OUTSIDE CLOSES
    >
      {/* Modal Container */}
      <div
        className="relative w-full max-w-5xl max-h-[90vh] flex flex-col bg-white rounded-[2rem] shadow-[0_35px_80px_rgba(0,0,0,0.12)] overflow-hidden"
        onClick={(e) => e.stopPropagation()} // ✅ CLICK INSIDE DOES NOT CLOSE
      >
        {/* Background Glow Layers */}
        <div className="absolute -top-12 -left-12 w-32 h-32 bg-gradient-to-br from-purple-300 via-pink-300 to-indigo-300 rounded-full opacity-20 blur-xl rotate-12 pointer-events-none" />
        <div className="absolute -bottom-14 -right-14 w-32 h-32 bg-gradient-to-br from-yellow-200 via-red-200 to-pink-200 rounded-full opacity-20 blur-xl rotate-45 pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-500 hover:text-gray-900 text-4xl font-extrabold z-30 transition-transform duration-200 hover:scale-110"
        >
          ×
        </button>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-10 py-10 space-y-10 relative z-10 guard-modal-scroll guard-scroll-safe">
          {/* Header */}
          <div className="text-center ">
            <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight">
              Task Details
            </h2>
            <p className="text-gray-500 mt-2 text-sm md:text-base">
              Review carefully before accepting.
            </p>
          </div>

          {/* Client Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {infoItems.map((info, idx) => (
              <div
                key={idx}
                className="relative flex items-start gap-4 p-5 rounded-3xl bg-white border border-gray-100 shadow-[0_20px_60px_rgba(0,0,0,0.08)] hover:shadow-[0_25px_80px_rgba(0,0,0,0.12)] transition-all duration-300 transform hover:-translate-y-1"
              >
                {info.icon}
                <div className="flex-1 min-w-0">
                  <p className="text-gray-500 text-sm font-semibold">
                    {info.label}
                  </p>
                  <p className="text-gray-900 font-bold text-lg whitespace-pre-wrap break-words overflow-hidden">
                    {info.value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Task Specific Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {taskItems.map((item) => (
              <div
                key={item.label}
                className="relative p-5 rounded-3xl bg-white border border-gray-100 shadow-[0_20px_60px_rgba(0,0,0,0.06)] hover:shadow-[0_25px_80px_rgba(0,0,0,0.12)] flex flex-col gap-3 transition-all duration-300 transform hover:-translate-y-1 hover:scale-[1.02]"
              >
                <div className="flex items-center gap-3">
                  {item.icon}
                  <p className="text-gray-500 text-sm font-bold">
                    {item.label}
                  </p>
                </div>

                <p className="text-gray-900 font-semibold whitespace-pre-wrap break-words">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          {/* Description */}
          <div className="p-6 rounded-3xl bg-white border border-gray-100 shadow-[0_20px_60px_rgba(0,0,0,0.05)]">
            <p className="text-gray-500 text-sm font-bold mb-2">
              Description:
            </p>

            <p className="text-gray-900 font-semibold whitespace-pre-wrap break-words leading-relaxed">
              {task.description}
            </p>
          </div>
        </div>

        {/* Sticky Accept Button */}
        <div className="px-10 py-6 bg-white border-t border-gray-200 flex justify-center shadow-inner backdrop-blur-sm relative z-20">
          <button
            onClick={() => onAccept(task._id)}
            className="relative w-full md:w-2/3 py-4 rounded-[28px] font-extrabold bg-gradient-to-r from-purple-600 via-pink-500 to-indigo-500 text-white shadow-2xl hover:shadow-[0_30px_80px_rgba(124,58,237,0.35)] transition-transform duration-300 transform hover:-translate-y-1 hover:scale-[1.02]"
          >
            Accept Task
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full shadow-sm animate-pulse"></span>
          </button>
        </div>

        {/* ✅ Custom Scrollbar CSS INSIDE COMPONENT */}
        <style>{`
          .guard-modal-scroll {
            scroll-behavior: smooth;
          }

          .guard-scroll-safe {
            padding-top: 46px;
            padding-bottom: 46px;
          }

          .guard-scroll-safe > *:first-child {
            margin-top: -46px;
          }
          .guard-scroll-safe > *:last-child {
            margin-bottom: -46px;
          }

          .guard-modal-scroll::-webkit-scrollbar {
            width: 12px;
          }

          .guard-modal-scroll::-webkit-scrollbar-track {
            background: rgba(255, 255, 255, 0.55);
            border-radius: 999px;
            box-shadow: inset 0 0 0 1px rgba(0,0,0,0.06);
            margin-top: 18px;
            margin-bottom: 18px;
          }

          .guard-modal-scroll::-webkit-scrollbar-thumb {
            border-radius: 999px;
            background: linear-gradient(180deg, #7c3aed, #ec4899, #4f46e5);
            border: 3px solid rgba(255, 255, 255, 0.75);
            box-shadow: 0 10px 25px rgba(124,58,237,0.22);
          }

          .guard-modal-scroll::-webkit-scrollbar-thumb:hover {
            background: linear-gradient(180deg, #6d28d9, #fb7185, #4338ca);
            box-shadow: 0 14px 35px rgba(236,72,153,0.22);
          }

          .guard-modal-scroll::-webkit-scrollbar-thumb:active {
            background: linear-gradient(180deg, #5b21b6, #db2777, #3730a3);
          }

          .guard-modal-scroll {
            scrollbar-width: thin;
            scrollbar-color: #8b5cf6 rgba(0,0,0,0.06);
          }
        `}</style>
      </div>
    </div>
  );
}
