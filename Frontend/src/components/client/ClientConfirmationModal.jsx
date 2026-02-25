// src/components/client/ClientConfirmationModal.jsx
import React from "react";

export default function ClientConfirmationModal({
  open,
  request,
  onClose,
  onConfirm,
  title = "Guard Request Confirmation",
  description,
  confirmText = "Confirm",
  rejectText = "Reject",
}) {
  if (!open || !request) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>

      <div className="relative rounded-xl bg-[#0b0c15] p-6 w-[400px] text-white">
        <h2 className="text-xl font-bold mb-4">{title}</h2>
        <p className="mb-4">
          {description ||
            `A guard has accepted your request. Please confirm or reject.`}
        </p>

        {request.location && <p><strong>Location:</strong> {request.location}</p>}
        {request.description && <p><strong>Description:</strong> {request.description}</p>}
        {request.days && <p><strong>Days:</strong> {request.days}</p>}
        {request.shift && <p><strong>Shift:</strong> {request.shift}</p>}
        {request.priority && <p><strong>Priority:</strong> {request.priority}</p>}

        <div className="mt-6 flex justify-end gap-3">
          {onClose && (
            <button
              className="px-4 py-2 bg-red-600 rounded hover:bg-red-700"
              onClick={onClose}
            >
              {rejectText}
            </button>
          )}
          {onConfirm && (
            <button
              className="px-4 py-2 bg-emerald-600 rounded hover:bg-emerald-700"
              onClick={onConfirm}
            >
              {confirmText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}