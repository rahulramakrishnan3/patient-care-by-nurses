import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { User } from "../models/User.js";

export async function protect(request, response, next) {
  const authorization = request.get("authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice(7)
    : null;

  if (!token) {
    return response.status(401).json({ message: "Authentication required." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    if (!mongoose.isValidObjectId(payload.sub)) {
      return response.status(401).json({ message: "Invalid authentication token." });
    }

    const user = await User.findById(payload.sub);

    if (!user) {
      return response.status(401).json({ message: "User account not found." });
    }

    request.user = user;
    return next();
  } catch (error) {
    if (
      error instanceof jwt.JsonWebTokenError ||
      error instanceof jwt.TokenExpiredError
    ) {
      return response.status(401).json({
        message: "Authentication token is invalid or expired.",
      });
    }

    return next(error);
  }
}

export function requireDoctor(request, response, next) {
  if (request.user.role !== "Doctor") {
    return response.status(403).json({ message: "Doctor access required." });
  }

  return next();
}
