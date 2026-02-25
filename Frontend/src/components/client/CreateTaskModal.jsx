import React, { useState, useMemo } from "react";
import { X, MapPin, Calendar, Clock, AlertTriangle } from "lucide-react";
import { calculateTaskPrice } from "../../utils/guardPricing";

export default function CreateTaskModal({ open, onClose, onSubmit }) {
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [days, setDays] = useState(1);
  const [shift, setShift] = useState("night"); // day | night | full
  const [priority, setPriority] = useState("medium"); // low | medium | high
  const [guardsNeeded, setGuardsNeeded] = useState(1);

  // ✅ Live pricing calculation from util
  const pricing = useMemo(
    () => calculateTaskPrice({ days, shift, priority }),
    [days, shift, priority]
  );

  if (!open) return null;

  const handleSubmit = () => {
    if (!location.trim()) return alert("Location is required!");
    if (!description.trim()) return alert("Description is required!");
    if (guardsNeeded < 1) return alert("At least 1 guard is required!");

    const payload = {
      location,
      description,
      days: Number(days),
      shift,
      priority,
      guardsNeeded: Number(guardsNeeded),
      pricing, // send pricing to backend
    };

    if (onSubmit) onSubmit(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-[#070A12] shadow-2xl shadow-black/60">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 p-5">
          <div>
            <h2 className="text-lg font-semibold text-white">Create Guard Request</h2>
            <p className="text-sm text-white/55">
              Fill details and we will notify nearby guards instantly.
            </p>
          </div>
          <button
            onClick={onClose}
            className="grid h-10 w-10 place-items-center rounded-2xl border border-white/10 bg-white/5 text-white/70 transition hover:bg-white/10"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 p-5">
          {/* Location */}
          <div>
            <label className="text-xs text-white/60">Location</label>
            <div className="relative mt-2">
              <MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/35" />
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Eg: Civil Mall Parking Area"
                className="h-12 w-full rounded-2xl border border-white/10 bg-white/5 pl-10 pr-4 text-sm text-white placeholder:text-white/35 outline-none focus:border-white/20"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs text-white/60">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what you need guard for..."
              className="mt-2 min-h-[110px] w-full rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white placeholder:text-white/35 outline-none focus:border-white/20"
            />
          </div>

          {/* Days + Shift + Priority + Guards Needed */}
          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="text-xs text-white/60">Days</label>
              <div className="relative mt-2">
                <Calendar size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/35" />
                <input
                  type="number"
                  min={1}
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                  className="h-12 w-full rounded-2xl border border-white/10 bg-white/5 pl-10 pr-4 text-sm text-white outline-none focus:border-white/20"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-white/60">Shift</label>
              <div className="relative mt-2">
                <Clock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/35" />
                <select
                  value={shift}
                  onChange={(e) => setShift(e.target.value)}
                  className="h-12 w-full rounded-2xl border border-white/10 bg-white/5 pl-10 pr-4 text-sm text-white outline-none focus:border-white/20"
                >
                  <option value="day">Day</option>
                  <option value="night">Night</option>
                  <option value="full">24 Hours</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs text-white/60">Priority</label>
              <div className="relative mt-2">
                <AlertTriangle size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/35" />
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="h-12 w-full rounded-2xl border border-white/10 bg-white/5 pl-10 pr-4 text-sm text-white outline-none focus:border-white/20"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs text-white/60">Guards Needed</label>
              <input
                type="number"
                min={1}
                value={guardsNeeded}
                onChange={(e) => setGuardsNeeded(e.target.value)}
                className="h-12 w-full rounded-2xl border border-white/10 bg-white/5 pl-3 pr-3 text-sm text-white outline-none focus:border-white/20"
              />
            </div>
          </div>

          {/* Pricing */}
          <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/6 to-white/2 p-5">
            <p className="text-xs text-white/55">Estimated Pricing</p>
            <div className="mt-2 flex items-end justify-between">
              <div>
                <p className="text-sm text-white/70">Base/day: NPR {pricing.basePerDay.toLocaleString()}</p>
                <p className="text-sm text-white/70">Priority Multiplier: x{pricing.multiplier}</p>
                <p className="text-sm text-white/70">Days: {days}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-white/55">Total</p>
                <p className="text-2xl font-semibold text-white">NPR {pricing.total.toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button
              onClick={onClose}
              className="h-12 rounded-2xl border border-white/10 bg-white/5 px-6 text-sm font-semibold text-white/80 transition hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="h-12 rounded-2xl bg-gradient-to-r from-purple-500/90 to-cyan-500/90 px-6 text-sm font-semibold text-white shadow-lg shadow-purple-500/20 transition hover:opacity-95"
            >
              Submit Request
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
