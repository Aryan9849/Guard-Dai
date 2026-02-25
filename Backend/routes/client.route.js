import express, { Router } from "express";
import { body } from "express-validator";
import {
  registerClient,
  loginClient,
  getClientProfile,
  logoutClient,
  getClientTasks,
  confirmGuard // <-- new import
} from "../controllers/client.controller.js";

import { authClient } from "../middleware/auth.middleware.js";
import { GuardRequest } from "../models/guardRequest.model.js";

const router = Router();

// ----------------------
// CLIENT REGISTER
// ----------------------
router.post(
  "/register",
  [
    body("email").isEmail(),
    body("fullname.firstname").isLength({ min: 3 }),
    body("phone").isLength({ min: 10 }),
    body("password").isLength({ min: 6 })
  ],
  registerClient
);

// ----------------------
// CLIENT LOGIN
// ----------------------
router.post(
  "/login",
  [
    body("email").isEmail(),
    body("password").isLength({ min: 6 })
  ],
  loginClient
);

// ----------------------
// CLIENT PROFILE
// ----------------------
router.get("/profile", authClient, getClientProfile);

// ----------------------
// CLIENT LOGOUT
// ----------------------
router.get("/logout", authClient, logoutClient);

// ----------------------
// CLIENT TASKS
// ----------------------
router.get("/tasks", authClient, getClientTasks);

// ----------------------
// CLIENT NOTIFICATIONS
// ----------------------
router.get("/notifications", authClient, async (req, res) => {
  try {
    const clientId = req.user._id;

    // Fetch tasks for this client, latest first
    const tasks = await GuardRequest.find({ client: clientId }).sort({ createdAt: -1 });

    const notifications = tasks.map((task) => ({
      id: task._id,
      message: `Task at ${task.location} is ${task.status}`,
      read: task.status === "completed",
    }));

    res.json({ notifications });
  } catch (err) {
    console.error("Error fetching notifications:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ----------------------
// CONFIRM GUARD
// ----------------------
router.post("/confirm-guard", authClient, confirmGuard);

export default router;