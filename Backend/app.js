import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";

import clientRouter from "./routes/client.route.js";
import guardRouter from "./routes/guard.route.js";
import guardRequestRouter from "./routes/guardRequest.route.js";

const app = express();

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve uploads folder
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.get("/", (req, res) => {
  res.send("Hello World");
});

// ROUTES
app.use("/clients", clientRouter);
app.use("/guards", guardRouter);
app.use("/guard-requests", guardRequestRouter);

export default app;
