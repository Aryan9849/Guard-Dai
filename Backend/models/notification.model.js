import mongoose, { Schema, model } from "mongoose";

const notificationSchema = new Schema({
  toRole: { type: String, enum: ["client", "guard"], required: true },
  toUser: { type: Schema.Types.ObjectId, required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: {
    type: String,
    enum: ["guardRequest_new", "task_accepted", "task_rejected", "system"],
    default: "system"
  },
  isRead: { type: Boolean, default: false },
  meta: { type: Object, default: {} }
}, { timestamps: true });

export const Notification = model("Notification", notificationSchema);
