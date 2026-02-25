import mongoose, { Schema, model } from "mongoose";

const taskSchema = new Schema(
  {
    client: { type: Schema.Types.ObjectId, ref: "Client", required: true },

    guardRequest: { type: Schema.Types.ObjectId, ref: "GuardRequest" },

    // when a guard accepts, we set this
    guard: { type: Schema.Types.ObjectId, ref: "Guard", default: null },

    title: {
      type: String,
      required: true,
      minlength: [3, "Title must be at least 3 characters"],
      default: "Guard Request",
    },

    description: { type: String, default: "" },

    location: { type: String, required: true },

    // ✅ FIXED
    shift: {
      type: String,
      enum: ["day", "night", "full"],
      default: "night",
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },

    // for guard side
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "completed", "cancelled"],
      default: "pending",
    },

    days: { type: Number, required: true, min: 1 },

    // pricing is always saved from backend calculation
    pricing: {
      basePerDay: { type: Number, default: 0 },
      multiplier: { type: Number, default: 1 },
      total: { type: Number, default: 0 },
    },

    startDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Task = model("Task", taskSchema);
