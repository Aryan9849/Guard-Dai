import express from "express";
import {
  createGuardRequest,
  getMyRequests,
  getSingleRequest,
} from "../controllers/GuardRequest.controller.js";

import { authClient } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/create", authClient, createGuardRequest);
router.get("/my", authClient, getMyRequests);
router.get("/:id", authClient, getSingleRequest);

export default router;
