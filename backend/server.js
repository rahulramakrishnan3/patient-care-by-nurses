import "dotenv/config";
import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import { errorHandler, notFound } from "./middleware/errorMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
import careLogRoutes from "./routes/careLogRoutes.js";
import patientRoutes from "./routes/patientRoutes.js";
import supplyRoutes from "./routes/supplyRoutes.js";
import userRoutes from "./routes/userRoutes.js";

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is required.");
}

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (_request, response) => {
  response.json({
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    status: "ok",
  });
});
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/care-logs", careLogRoutes);
app.use("/api/supplies", supplyRoutes);
app.use(notFound);
app.use(errorHandler);

await connectDB();
app.listen(port, () => {
  console.log(`API server listening on http://localhost:${port}`);
});
