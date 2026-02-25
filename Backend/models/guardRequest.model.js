import mongoose, { Schema, model } from "mongoose";

const guardRequestSchema = new Schema(
  {
    client: { type: Schema.Types.ObjectId, ref: "Client", required: true },

    location: { type: String, required: true },
    description: { type: String, default: "" },

    days: { type: Number, required: true, min: 1 },

    shift: {
      type: String,
      enum: ["day", "night", "full"],
      required: true,
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },

    pricing: {
      basePerDay: { type: Number, default: 0 },
      multiplier: { type: Number, default: 1 },
      total: { type: Number, default: 0 },
    },

    status: {
      type: String,
      enum: [
        "open",
        "assigned",
        "pendingClient",
        "in_progress",
        "completed",
        "completed_by_guard", // ✅ Added this
        "cancelled",
      ],
      default: "open",
    },

    guardsNeeded: { type: Number, required: true, min: 1, default: 1 },

    // 🔹 Correct fields for multiple guards / confirmed guard
    assignedGuards: [{ type: Schema.Types.ObjectId, ref: "Guard" }], // guards who applied / accepted
    confirmedGuard: { type: Schema.Types.ObjectId, ref: "Guard" }, // client-selected guard

    startDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const GuardRequest = model("GuardRequest", guardRequestSchema);