import mongoose, { Schema, model } from "mongoose";

const taskOfferSchema = new Schema(
  {
    task: {
      type: Schema.Types.ObjectId,
      ref: "Task",
      required: true,
    },

    guard: {
      type: Schema.Types.ObjectId,
      ref: "Guard",
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "expired"],
      default: "pending",
    },
  },
  { timestamps: true }
);

// prevent duplicate offer to same guard for same task
taskOfferSchema.index({ task: 1, guard: 1 }, { unique: true });

export const TaskOffer = model("TaskOffer", taskOfferSchema);
