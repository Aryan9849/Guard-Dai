import { GuardRequest } from "../models/guardRequest.model.js";
import { Guard } from "../models/guard.model.js";
import { calculatePricing } from "../services/pricing.service.js";
import { getIO } from "../socket/index.js";

export const createGuardRequest = async (req, res) => {
  try {
    const clientId = req.client?._id;

    if (!clientId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const {
      location,
      description,
      days,
      shift,
      priority,
      guardsNeeded,
      startDate,
    } = req.body;

    if (!location || !days || !shift || !priority) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const pricing = calculatePricing({ shift, priority, days });

    const request = await GuardRequest.create({
      client: clientId,
      location,
      description,
      days,
      shift,
      priority,
      guardsNeeded: guardsNeeded || 1,
      pricing,
      startDate: startDate || Date.now(),
      status: "open",
    });

    const io = getIO();

    // ✅ Find guards who are online (have socketId)
    const onlineGuards = await Guard.find({
      isBlocked: false,
      status: "active", // keep this IF you are setting status active in socket register
      socketId: { $exists: true, $ne: null },
    }).select("_id socketId fullname status");

    console.log("==================================================");
    console.log("🆕 New Guard Request Created:", request._id);
    console.log("📌 Total online guards:", onlineGuards.length);

    // ✅ Send notification to each online guard
    onlineGuards.forEach((g) => {
      console.log("📤 Sending request to guard:", g._id, "socket:", g.socketId);

      io.to(g.socketId).emit("guard:newRequest", {
        message: "New guard request available",
        request,
      });
    });

    // ✅ Notify client via room (only works if client joins room client:<id>)
    io.to(`client:${clientId}`).emit("client:requestCreated", {
      message: "Request created successfully",
      request,
    });

    console.log("✅ Request emitted to guards & client");
    console.log("==================================================");

    return res.status(201).json({
      message: "Guard request created",
      request,
    });
  } catch (err) {
    console.log("❌ createGuardRequest error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getMyRequests = async (req, res) => {
  try {
    const clientId = req.client?._id;
    if (!clientId) return res.status(401).json({ message: "Unauthorized" });

    const requests = await GuardRequest.find({ client: clientId })
      .populate("assignedGuards")
      .populate("tasks")
      .sort({ createdAt: -1 });

    res.json({ requests });
  } catch (err) {
    console.log("❌ getMyRequests error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

export const getSingleRequest = async (req, res) => {
  try {
    const { id } = req.params;

    const request = await GuardRequest.findById(id)
      .populate("assignedGuards")
      .populate("tasks")
      .populate("client");

    if (!request) return res.status(404).json({ message: "Request not found" });

    res.json({ request });
  } catch (err) {
    console.log("❌ getSingleRequest error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};
