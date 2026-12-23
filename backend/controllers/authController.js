import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { generateToken } from "../utils/generateToken.js";

function sessionResponse(user) {
  return { token: generateToken(user.id), user: user.toJSON() };
}

export async function signup(request, response, next) {
  try {
    const { email, name, password, role } = request.body;

    if (
      typeof email !== "string" ||
      typeof name !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !name.trim() ||
      password.length < 6 ||
      !["Doctor", "Nurse"].includes(role)
    ) {
      return response.status(400).json({
        message: "Name, email, password (at least 6 characters), and a valid role are required.",
      });
    }

    const user = await User.create({
      email: email.trim().toLowerCase(),
      name: name.trim(),
      password: await bcrypt.hash(password, 12),
      role,
    });

    return response.status(201).json(sessionResponse(user));
  } catch (error) {
    return next(error);
  }
}

export async function login(request, response, next) {
  try {
    const { email, password } = request.body;

    if (typeof email !== "string" || typeof password !== "string") {
      return response.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");
    const passwordMatches = user && (await bcrypt.compare(password, user.password));

    if (!passwordMatches) {
      return response.status(401).json({ message: "Invalid email or password." });
    }

    return response.json(sessionResponse(user));
  } catch (error) {
    return next(error);
  }
}

export function currentUser(request, response) {
  return response.json({ user: request.user.toJSON() });
}
