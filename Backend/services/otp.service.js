import redisClient from "../config/redis.js";
import { transporter } from "../config/mail.js";
import { generateOTP } from "../util/otp.js";
import bcrypt from "bcrypt";
import User from "../Models/user.js";

// SEND OTP
export const sendOTP = async (email) => {
  if (!email) {
    return {
      success: false,
      statusCode: 400,
      message: "Email is required.",
    };
  }

  const otp = generateOTP();

  await redisClient.set(`otp:${email}`, otp, {
    EX: 300,
  });

  await transporter.sendMail({
    from: `"LearnHub" <${process.env.EMAIL}>`,
    to: email,
    subject: "Verify Your Email - LearnHub",
    text: `Your LearnHub verification code is ${otp}. This code is valid for 5 minutes.`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
      </head>
      <body style="margin:0;padding:0;background:#f4f7fb;font-family:Arial,Helvetica,sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 0;background:#f4f7fb;">
          <tr>
            <td align="center">
              <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;">
                <tr>
                  <td align="center" style="background:#2563eb;padding:30px;">
                    <h1 style="margin:0;color:#ffffff;font-size:28px;">LearnHub</h1>
                    <p style="margin:8px 0 0;color:#dbeafe;font-size:14px;">
                      Learn. Grow. Succeed.
                    </p>
                  </td>
                </tr>

                <tr>
                  <td style="padding:40px 35px;">
                    <h2 style="margin-top:0;color:#111827;">
                      Verify Your Email Address
                    </h2>

                    <p style="color:#4b5563;font-size:16px;line-height:1.7;">
                      Hello,
                    </p>

                    <p style="color:#4b5563;font-size:16px;line-height:1.7;">
                      Thank you for choosing <strong>LearnHub</strong>.
                      Use the verification code below to complete your request.
                    </p>

                    <div style="margin:35px 0;text-align:center;">
                      <div style="display:inline-block;padding:18px 40px;background:#eff6ff;border:2px dashed #2563eb;border-radius:10px;font-size:34px;font-weight:bold;letter-spacing:10px;color:#2563eb;">
                        ${otp}
                      </div>
                    </div>

                    <p style="text-align:center;color:#ef4444;font-size:15px;font-weight:bold;">
                      This code expires in 5 minutes.
                    </p>

                    <hr style="border:none;border-top:1px solid #e5e7eb;margin:35px 0;">

                    <p style="color:#6b7280;font-size:14px;line-height:1.7;">
                      If you did not request this verification code, you can safely ignore this email.
                    </p>
                  </td>
                </tr>

                <tr>
                  <td align="center" style="background:#f9fafb;padding:25px;border-top:1px solid #e5e7eb;">
                    <p style="margin:0;color:#374151;font-weight:bold;font-size:16px;">
                      LearnHub Team
                    </p>

                    <p style="margin:8px 0 0;color:#9ca3af;font-size:13px;">
                      © ${new Date().getFullYear()} LearnHub. All rights reserved.
                    </p>

                    <p style="margin-top:15px;color:#9ca3af;font-size:12px;">
                      This is an automated email. Please do not reply.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  });

  return {
    success: true,
    statusCode: 200,
    message: "OTP sent successfully.",
  };
};

// VERIFY OTP
export const verifyOTP = async (email, otp) => {
  if (!email || !otp) {
    return {
      success: false,
      statusCode: 400,
      message: "Email and OTP are required.",
    };
  }

  const storedOtp = await redisClient.get(`otp:${email}`);

  if (!storedOtp) {
    return {
      success: false,
      statusCode: 400,
      message: "OTP expired or not found.",
    };
  }

  if (String(storedOtp) !== String(otp).trim()) {
    return {
      success: false,
      statusCode: 400,
      message: "Invalid OTP.",
    };
  }

  await redisClient.del(`otp:${email}`);

  return {
    success: true,
    statusCode: 200,
    message: "OTP verified successfully.",
  };
};

// VERIFY PASSWORD
export const verifyPassword = async (password, userId) => {
  if (!password || !userId) {
    return {
      success: false,
      statusCode: 400,
      message: "Password and user ID are required.",
    };
  }

  const user = await User.findById(userId);

  if (!user) {
    return {
      success: false,
      statusCode: 404,
      message: "User not found.",
    };
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return {
      success: false,
      statusCode: 401,
      message: "Invalid password.",
    };
  }

  return {
    success: true,
    statusCode: 200,
    message: "Password verified successfully.",
  };
};

// CHECK EMAIL EXISTENCE
export const existEmail = async (email) => {
  if (!email) {
    return {
      success: false,
      statusCode: 400,
      message: "Email is required.",
    };
  }

  const user = await User.findOne({ email });

  if (!user) {
    return {
      success: false,
      statusCode: 404,
      message: "Email not registered.",
    };
  }

  return {
    success: true,
    statusCode: 200,
    message: "Email verified.",
  };
};

// CHANGE PASSWORD
export const changePassword = async ({ email, oldPassword, newPassword }) => {
  if (!email || !oldPassword || !newPassword) {
    return {
      success: false,
      statusCode: 400,
      message: "All fields are required.",
    };
  }

  if (newPassword.length < 8) {
    return {
      success: false,
      statusCode: 400,
      message: "New password must be at least 8 characters.",
    };
  }

  const user = await User.findOne({ email });

  if (!user) {
    return {
      success: false,
      statusCode: 404,
      message: "User not found.",
    };
  }

  const isMatch = await bcrypt.compare(oldPassword, user.password);

  if (!isMatch) {
    return {
      success: false,
      statusCode: 401,
      message: "Old password is incorrect.",
    };
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  user.password = hashedPassword;
  await user.save();

  return {
    success: true,
    statusCode: 200,
    message: "Password changed successfully.",
  };
};
