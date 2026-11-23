import { emailQueue } from "../config/email.queue.js";
import User from "../Models/user.js";
import { generateAccessToken, generateRefreshToken } from "../util/token.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}

export const signupUser = async ({ username, email, password, role }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) throw new AppError("User already exists", 409);

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = await User.create({
    username,
    email,
    password: hashedPassword,
    role,
  });

  const accessToken = generateAccessToken(newUser);
  const refreshToken = generateRefreshToken(newUser);

  await emailQueue.add(
    "welcome-email",
    { email: newUser.email, name: newUser.username },
    { attempts: 3, backoff: { type: "exponential", delay: 5000 } },
  );

  return {
    user: {
      id: newUser._id,
      username: newUser.username,
      email: newUser.email,
      role: newUser.role,
    },
    accessToken,
    refreshToken,
  };
};
