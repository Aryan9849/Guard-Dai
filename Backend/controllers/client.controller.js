// controllers/client.controller.js
import { validationResult } from "express-validator";
import { Client } from "../models/client.model.js";
import { createClient } from "../services/client.service.js";
import { BlacklistToken } from "../models/blacklistToken.model.js";
import { GuardRequest } from "../models/guardRequest.model.js";

// ------------------- REGISTER CLIENT -------------------
export const registerClient = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { fullname: { firstname, lastname }, email, phone, password, address } = req.body;

    if (await Client.findOne({ email })) {
      return res.status(400).json({ message: "Client already exists" });
    }

    const hashedPassword = await Client.hashPassword(password);

    const client = await createClient({
      fullname: { firstname, lastname },
      email,
      phone,
      password: hashedPassword,
      address,
    });

    const token = await client.generateAuthToken();
    res.status(201).json({ token, client });
  } catch (error) {
    console.error("REGISTER CLIENT ERROR:", error);
    res.status(500).json({ message: "Registration failed", error: error.message });
  }
};

// ------------------- LOGIN CLIENT -------------------
export const loginClient = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { email, password } = req.body;
    const client = await Client.findOne({ email }).select("+password");
    if (!client) return res.status(401).json({ message: "Invalid email or password" });

    const isMatch = await client.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: "Invalid email or password" });

    const token = await client.generateAuthToken();
    res.status(200).json({ token, client });
  } catch (error) {
    console.error("LOGIN CLIENT ERROR:", error);
    res.status(500).json({ message: "Login failed", error: error.message });
  }
};

// ------------------- GET CLIENT PROFILE -------------------
export const getClientProfile = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    res.status(200).json(req.user);
  } catch (error) {
    console.error("GET CLIENT PROFILE ERROR:", error);
    res.status(500).json({ message: "Failed to fetch profile", error: error.message });
  }
};

// ------------------- LOGOUT CLIENT -------------------
export const logoutClient = async (req, res) => {
  try {
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1];
    if (token) await BlacklistToken.create({ token });

    res.clearCookie("token");
    res.status(200).json({ message: "Logout successful" });
  } catch (error) {
    console.error("LOGOUT CLIENT ERROR:", error);
    res.status(500).json({ message: "Logout failed", error: error.message });
  }
};

// ------------------- GET CLIENT TASKS -------------------
export const getClientTasks = async (req, res) => {
  try {
    const clientId = req.user?._id;
    if (!clientId) return res.status(401).json({ message: "Unauthorized" });

    const tasks = await GuardRequest.find({ client: clientId })
      .populate({ path: "confirmedGuard", select: "fullname phone rating" })
      .populate({ path: "assignedGuards", select: "fullname phone rating" })
      .sort({ createdAt: -1 });

    res.status(200).json({ tasks });
  } catch (error) {
    console.error("GET CLIENT TASKS ERROR:", error);
    res.status(500).json({ message: "Failed to fetch tasks", error: error.message });
  }
};

// ------------------- GET CLIENT NOTIFICATIONS -------------------
export const getClientNotifications = async (req, res) => {
  try {
    const clientId = req.user?._id;
    if (!clientId) return res.status(401).json({ message: "Unauthorized" });

    const notifications = await GuardRequest.find({
      client: clientId,
      status: "pendingClient",
    })
      .populate({ path: "confirmedGuard", select: "fullname phone rating" })
      .populate({ path: "assignedGuards", select: "fullname phone rating" })
      .sort({ createdAt: -1 })
      .limit(20);

    res.status(200).json({ notifications });
  } catch (error) {
    console.error("GET CLIENT NOTIFICATIONS ERROR:", error);
    res.status(500).json({ message: "Failed to fetch notifications", error: error.message });
  }
};

// ------------------- CONFIRM GUARD -------------------
export const confirmGuard = async (req, res) => {
  try {
    const clientId = req.user?._id;
    const { taskId, guardId } = req.body;

    if (!clientId) return res.status(401).json({ message: "Unauthorized" });
    if (!taskId || !guardId)
      return res.status(400).json({ message: "Task ID and Guard ID are required" });

    const task = await GuardRequest.findOne({ _id: taskId, client: clientId });
    if (!task) return res.status(404).json({ message: "Task not found" });

    // Ensure the selected guard is assigned
    const guardExists = task.assignedGuards.some(g => g.toString() === guardId);
    if (!guardExists)
      return res.status(400).json({ message: "Selected guard is not in assigned guards" });

    // Set confirmed guard and status
    task.confirmedGuard = guardId;
    task.status = "assigned";
    await task.save();

    // Re-populate to guarantee objects
    await task.populate({ path: "confirmedGuard", select: "fullname phone rating" });
    await task.populate({ path: "assignedGuards", select: "fullname phone rating" });

    res.status(200).json({ task });
  } catch (error) {
    console.error("CONFIRM GUARD ERROR:", error);
    res.status(500).json({ message: "Failed to confirm guard", error: error.message });
  }
};