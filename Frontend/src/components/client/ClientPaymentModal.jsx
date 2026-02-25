// src/components/client/ClientPaymentModal.jsx
import React, { useState, useContext } from "react";
import { ClientDataContext } from "../../context/ClientContext";

export default function ClientPaymentModal({ open, task, onClose, onPay }) {
  const { addToTotalSpent } = useContext(ClientDataContext); // ✅ get function from context
  const [selectedPayment, setSelectedPayment] = useState("online");
  const [rating, setRating] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!open || !task) return null;

  const handlePay = async () => {
    if (!selectedPayment) return alert("Please select a payment method.");
    if (!rating || rating < 1 || rating > 5)
      return alert("Please provide a rating between 1 and 5.");

    console.log("💳 Payment started for task:", task._id);
    console.log("⭐ Rating given:", rating);

    setSubmitting(true);
    try {
      // Call parent onPay function (e.g., to update backend)
      await onPay({ method: selectedPayment, rating: Number(rating) });
      console.log("✅ Payment & rating sent to backend/context.");

      // ✅ Add total to cumulative totalSpent
      const amount = task.pricing?.total || 0;
      if (amount > 0) {
        addToTotalSpent(amount);
        console.log("💰 TotalSpent updated:", amount);
      }

      onClose(); // close modal after payment
    } catch (err) {
      console.error("❌ Payment error:", err);
    }
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>

      <div className="relative rounded-xl bg-[#0b0c15] p-6 w-[400px] text-white">
        <h2 className="text-xl font-bold mb-4">Payment for Task</h2>

        <p className="mb-4">
          Task: <strong>{task.description}</strong>
        </p>
        <p className="mb-4">
          Total Amount: <strong>${task.pricing?.total || 0}</strong>
        </p>

        <div className="mb-4">
          <label className="block mb-2">Select Payment Method:</label>
          <select
            className="w-full rounded p-2 bg-[#1a1c27] text-white"
            value={selectedPayment}
            onChange={(e) => setSelectedPayment(e.target.value)}
          >
            <option value="online">Online Payment</option>
            <option value="cash">Cash on Delivery</option>
          </select>
        </div>

        <div className="mb-4">
          <label className="block mb-2">Rate the Guard (1-5):</label>
          <input
            type="number"
            min="1"
            max="5"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            className="w-full rounded p-2 bg-[#1a1c27] text-white"
          />
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            className="px-4 py-2 bg-gray-600 rounded hover:bg-gray-700"
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 bg-emerald-600 rounded hover:bg-emerald-700"
            onClick={handlePay}
            disabled={submitting}
          >
            {submitting ? "Processing..." : "Pay & Rate"}
          </button>
        </div>
      </div>
    </div>
  );
}