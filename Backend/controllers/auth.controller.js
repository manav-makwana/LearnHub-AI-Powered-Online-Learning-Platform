import {
  signupUser,
  loginUser,
  generateNewToken,
  isAuth,
} from "../services/auth.service.js";

// SIGNUP
export const signup = async (req, res) => {
  try {
    const { username, email, password, role } = req.body;

    console.log(role);
    const result = await signupUser({
      username,
      email,
      password,
      role,
    });

    if (!result.success) {
      return res.status(result.statusCode).json({
        success: false,
        message: result.message,
      });
    }

    res.cookie("accessToken", result.accessToken, {
      httpOnly: true,
      secure: false,
    });

    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: false,
    });

    return res.status(result.statusCode).json({
      success: true,
      message: result.message,
      user: result.user,
    });
  } catch (error) {
    console.error("Signup Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// LOGIN
export const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    const result = await loginUser({
      email,
      password,
      role,
    });

    if (!result.success) {
      return res.status(result.statusCode).json({
        success: false,
        message: result.message,
      });
    }

    res.cookie("accessToken", result.accessToken, {
      httpOnly: true,
      secure: false,
    });

    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: false,
    });

    return res.status(result.statusCode).json({
      success: true,
      message: result.message,
      user: result.user,
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// LOGOUT
export const logout = (req, res) => {
  try {
    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: false,
    });

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: false,
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch (error) {
    console.error("Logout Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// CHECK AUTHENTICATION
export const isAuthenticated = async (req, res) => {
  try {
    const token = req.cookies?.accessToken;

    const result = await isAuth(token);

    if (!result.success) {
      return res.status(result.statusCode).json({
        success: false,
        message: result.message,
      });
    }

    return res.status(200).json({
      success: true,
      user: result.user,
    });
  } catch (error) {
    console.error("Authentication Error:", error);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired access token.",
    });
  }
};

// REFRESH TOKEN
export const refresh = async (req, res) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    const result = await generateNewToken(refreshToken);

    if (!result.success) {
      return res.status(result.statusCode).json({
        success: false,
        message: result.message,
      });
    }

    res.cookie("accessToken", result.accessToken, {
      httpOnly: true,
      secure: false,
    });

    return res.status(200).json({
      success: true,
      message: "Access token refreshed.",
    });
  } catch (error) {
    console.error("Refresh Token Error:", error);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired refresh token.",
    });
  }
};
