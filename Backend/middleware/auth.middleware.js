import { Client } from "../models/client.model.js";
import { Guard } from "../models/guard.model.js";
import { BlacklistToken } from "../models/blacklistToken.model.js";
import jwt from "jsonwebtoken";

// ------------------- AUTH CLIENT -------------------
export const authClient = async (req, res, next) => {
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1];
    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    // Check if token is blacklisted
    const isBlackListed = await BlacklistToken.findOne({ token });
    if (isBlackListed) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    try {
        // Verify JWT
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Find Client by decoded ID
        const client = await Client.findById(decoded._id);
        if (!client) {
            return res.status(401).json({ message: "Client not found!" });
        }

        // Attach client to request
        req.user = client; // frontend usually doesn't use policeVerification, so keep as user

        return next();
    } catch (error) {
        return res.status(401).json({ message: "Unauthorized" });
    }
};

// ------------------- AUTH GUARD -------------------
export const authGuard = async (req, res, next) => {
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1];
    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    // Check if token is blacklisted
    const isBlackListed = await BlacklistToken.findOne({ token });
    if (isBlackListed) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    try {
        // Verify JWT
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Find Guard by decoded ID
        const guard = await Guard.findById(decoded._id);
        if (!guard) {
            return res.status(401).json({ message: "Guard not found!" });
        }

        // ✅ Attach guard to request as req.guard (not req.user)
        req.guard = guard;

        return next();
    } catch (error) {
        return res.status(401).json({ message: "Unauthorized" });
    }
};
