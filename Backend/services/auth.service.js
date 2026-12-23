import { emailQueue } from "../config/email.queue.js";
import User from "../Models/user.js";
import { generateAccessToken, generateRefreshToken } from "../util/token.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// SIGNUP
export const signupUser = async ({ username, email, password, role }) => {
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    return {
      success: false,
      statusCode: 409,
      message: "User already exists.",
    };
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = await User.create({
    username,
    email,
    password: hashedPassword,
    role,
  });

  const accessToken = generateAccessToken(newUser);
  const refreshToken = generateRefreshToken(newUser);

  try {
    await emailQueue.add(
      "welcome-email",
      {
        email: newUser.email,
        name: newUser.username,
      },
      {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 5000,
        },
      },
    );
  } catch (error) {
    console.error("Welcome email queue error:", error);
  }

  return {
    success: true,
    statusCode: 201,
    message: "Signup successful.",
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

// LOGIN
export const loginUser = async ({ email, password, role }) => {
  const user = await User.findOne({ email });

  if (!user) {
    return {
      success: false,
      statusCode: 401,
      message: "Invalid email or password.",
    };
  }

  console.log(role);
  console.log(user.role);

  if (role !== user.role) {
    return {
      success: false,
      statusCode: 403,
      message: "Role does not match.",
    };
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return {
      success: false,
      statusCode: 401,
      message: "Invalid email or password.",
    };
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  return {
    success: true,
    statusCode: 200,
    message: "Login successful.",
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
    },
    accessToken,
    refreshToken,
  };
};

// CHECK AUTHENTICATION
export const isAuth = async (token) => {
  if (!token) {
    return {
      success: false,
      statusCode: 401,
      message: "Not authenticated.",
    };
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  const user = await User.findById(decoded.id).select("-password");

  if (!user) {
    return {
      success: false,
      statusCode: 401,
      message: "User not found.",
    };
  }

  return {
    success: true,
    statusCode: 200,
    user,
  };
};

// GENERATE NEW ACCESS TOKEN
export const generateNewToken = async (refreshToken) => {
  if (!refreshToken) {
    return {
      success: false,
      statusCode: 401,
      message: "Refresh token not found.",
    };
  }

  const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

  const user = await User.findById(decoded.id);

  if (!user) {
    return {
      success: false,
      statusCode: 401,
      message: "User not found.",
    };
  }

  const newAccessToken = generateAccessToken(user);

  return {
    success: true,
    statusCode: 200,
    accessToken: newAccessToken,
  };
};
