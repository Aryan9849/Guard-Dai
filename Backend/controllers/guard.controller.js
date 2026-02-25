import { validationResult } from "express-validator";
import { Guard } from "../models/guard.model.js";
import { createGuard } from "../services/guard.service.js";

/* ================= REGISTER GUARD ================= */
export const registerGuard = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { fullname, email, password, phone, experience, address } = req.body;

    const existingGuard = await Guard.findOne({ email });
    if (existingGuard) {
      return res.status(400).json({ message: "Guard already exists" });
    }

    const hashedPassword = await Guard.hashPassword(password);

    const guard = await createGuard({
      fullname: {
        firstname: fullname.firstname,
        lastname: fullname.lastname,
      },
      email,
      password: hashedPassword,
      phone,
      address,
      experience: experience || 0,
      documents: {
        idProof: req.file ? `/uploads/guards/${req.file.filename}` : null,
        policeVerification: false,
      },
      status: "inactive", 
      rating: { average: 0, count: 0 }, // Ensure rating is initialized
    });

    const token = guard.generateAuthToken();

    res.status(201).json({
      message: "Guard registered successfully",
      token,
      guard,
    });
  } catch (error) {
    console.error("Register Guard Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= LOGIN GUARD ================= */
export const loginGuard = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;
    const guard = await Guard.findOne({ email }).select("+password");
    if (!guard) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await guard.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = guard.generateAuthToken();

    res.status(200).json({
      message: "Login successful",
      token,
      guard,
    });
  } catch (error) {
    console.error("Login Guard Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= GET GUARD PROFILE ================= */
export const getGuardProfile = async (req, res) => {
  try {
    res.status(200).json({ guard: req.guard });
  } catch (error) {
    console.error("Profile Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= RATE GUARD ================= */
export const rateGuard = async (req, res) => {
  try {
    const { guardId, rating } = req.body;

    if (!guardId || rating == null) {
      return res.status(400).json({ message: "Guard ID and rating are required" });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    const guard = await Guard.findById(guardId);
    if (!guard) {
      return res.status(404).json({ message: "Guard not found" });
    }

    // Ensure rating object exists
    if (!guard.rating) {
      guard.rating = { average: 0, count: 0 };
    }

    const currentAverage = typeof guard.rating.average === "number" ? guard.rating.average : 0;
    const currentCount = typeof guard.rating.count === "number" ? guard.rating.count : 0;

    const newCount = currentCount + 1;
    const newAverage = ((currentAverage * currentCount) + rating) / newCount;

    guard.rating.average = Number(newAverage.toFixed(1));
    guard.rating.count = newCount;

    await guard.save();

    res.status(200).json({
      message: "Rating updated successfully",
      rating: guard.rating,
    });
  } catch (error) {
    console.error("Rate Guard Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};