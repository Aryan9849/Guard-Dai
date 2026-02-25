import express from "express";
import { body } from "express-validator";
import multer from "multer";
import path from "path";
import fs from "fs";
import {
  registerGuard,
  loginGuard,
  getGuardProfile,
  rateGuard,
} from "../controllers/guard.controller.js";
import { authGuard } from "../middleware/auth.middleware.js";

const router = express.Router();

/* ================= MULTER CONFIG ================= */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(process.cwd(), "uploads", "guards");
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${file.fieldname}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error("Only images (jpg, jpeg, png) or PDF allowed"));
    }
  },
});

/* ================= REGISTER GUARD ================= */
router.post(
  "/register",
  upload.single("idProof"),
  (req, res, next) => {
    if (req.body.fullname && typeof req.body.fullname === "string") {
      try {
        req.body.fullname = JSON.parse(req.body.fullname);
      } catch (err) {
        return res.status(400).json({ message: "Invalid fullname format" });
      }
    }
    next();
  },
  [
    body("fullname.firstname")
      .isLength({ min: 3 })
      .withMessage("First name must be at least 3 characters"),
    body("fullname.lastname")
      .isLength({ min: 3 })
      .withMessage("Last name must be at least 3 characters"),
    body("email").isEmail().withMessage("Invalid email"),
    body("phone").isLength({ min: 10 }).withMessage("Invalid phone number"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
    body("experience").optional().isInt({ min: 0 }).withMessage("Experience must be a positive number"),
  ],
  registerGuard
);

/* ================= LOGIN GUARD ================= */
router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Invalid email"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password required"),
  ],
  loginGuard
);

/* ================= GUARD PROFILE ================= */
router.get("/profile", authGuard, getGuardProfile);

/* ================= RATE GUARD ================= */
router.post("/rate", rateGuard);

export default router;