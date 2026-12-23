import { User } from "../models/User.js";

export async function listUsers(_request, response, next) {
  try {
    const users = await User.find().sort({ name: 1 });
    return response.json({ users: users.map((user) => user.toJSON()) });
  } catch (error) {
    return next(error);
  }
}
