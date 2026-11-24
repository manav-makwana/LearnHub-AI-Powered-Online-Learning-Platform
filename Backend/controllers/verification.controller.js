import {
  sendOTP,
  verifyOTP,
  verifyPassword,
  existEmail,
  changePassword,
} from "../services/otp.service.js";

// SEND OTP
export const send_otp = async (req, res) => {
  try {
    const { email } = req.body;

    const result = await sendOTP(email);

    return res.status(result.statusCode).json({
      success: result.success,
      message: result.message,
    });
  } catch (error) {
    console.error("Send OTP Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// VERIFY OTP
export const verify_otp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const result = await verifyOTP(email, otp);

    return res.status(result.statusCode).json({
      success: result.success,
      message: result.message,
    });
  } catch (error) {
    console.error("Verify OTP Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// VERIFY PASSWORD
export const verify_password = async (req, res) => {
  try {
    const { password, userid } = req.body;

    const result = await verifyPassword(password, userid);

    return res.status(result.statusCode).json({
      success: result.success,
      message: result.message,
    });
  } catch (error) {
    console.error("Verify Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// CHECK EMAIL EXISTENCE
export const exist_email = async (req, res) => {
  try {
    const { email } = req.body;

    const result = await existEmail(email);

    return res.status(result.statusCode).json({
      success: result.success,
      message: result.message,
    });
  } catch (error) {
    console.error("Exist Email Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// CHANGE PASSWORD
export const change_password = async (req, res) => {
  try {
    const { email, oldPassword, newPassword } = req.body;

    const result = await changePassword({
      email,
      oldPassword,
      newPassword,
    });

    return res.status(result.statusCode).json({
      success: result.success,
      message: result.message,
    });
  } catch (error) {
    console.error("Change Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
