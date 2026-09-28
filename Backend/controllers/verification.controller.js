import redisClient from "../config/redis.js";
import { transporter } from "../config/mail.js";
import { generateOTP } from "../util/otp.js";
import bcrypt from "bcrypt";
import User from "../Models/user.js";
import dotenv from "dotenv";

dotenv.config();

export const send_otp = async (req, res) => {
  try {
    const { email } = req.body;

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

                <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 8px 24px rgba(0,0,0,0.08);">

                  <!-- Header -->
                  <tr>
                    <td align="center" style="background:#2563eb;padding:30px;">
                      <h1 style="margin:0;color:#ffffff;font-size:28px;">
                        LearnHub
                      </h1>
                      <p style="margin:8px 0 0;color:#dbeafe;font-size:14px;">
                        Learn. Grow. Succeed.
                      </p>
                    </td>
                  </tr>

                  <!-- Body -->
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
                        <div style="
                          display:inline-block;
                          padding:18px 40px;
                          background:#eff6ff;
                          border:2px dashed #2563eb;
                          border-radius:10px;
                          font-size:34px;
                          font-weight:bold;
                          letter-spacing:10px;
                          color:#2563eb;
                        ">
                          ${otp}
                        </div>
                      </div>

                      <p style="text-align:center;color:#ef4444;font-size:15px;font-weight:bold;">
                        This code expires in 5 minutes.
                      </p>

                      <hr style="border:none;border-top:1px solid #e5e7eb;margin:35px 0;">

                      <p style="color:#6b7280;font-size:14px;line-height:1.7;">
                        If you did not request this verification code, you can safely
                        ignore this email. Your account remains secure.
                      </p>

                    </td>
                  </tr>

                  <!-- Footer -->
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
    res.status(200).json({ success: true, message: "OTP sent successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, error: err.message });
  }
};

export const verify_otp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const storedOtp = await redisClient.get(`otp:${email}`);

    if (!storedOtp) {
      return res.status(400).json({ message: "OTP expired or not found" });
    }

    if (String(storedOtp) !== String(otp).trim()) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    // delete after success
    await redisClient.del(`otp:${email}`);

    res.json({ success: true, message: "OTP verified" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, error: err.message });
  }
};

export const verify_password = async (req, res) => {
  try {
    const { password, userid } = req.body;

    if (!password || !userid) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const user = await User.findById(userid);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid Password" });
    }

    res.json({ success: true, message: "successful password verify" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, error: error.message });
  }
};

export const exist_email = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Email not registered",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Email verified",
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

export const change_password = async (req, res) => {
  try {
    const { email, oldPassword, newPassword } = req.body;

    if (!email || !oldPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Old password is incorrect",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
