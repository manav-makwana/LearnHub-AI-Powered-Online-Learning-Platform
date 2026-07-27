import redisClient from "../config/redis.js";
import { transporter } from "../config/mail.js";
import { generateOTP } from "../util/otp.js";
import bcrypt from "bcrypt";
import User from "../Models/user.js";
import axios from "axios";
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
      from: process.env.EMAIL,
      to: `${email}`,
      subject: "Your OTP Code",
      text: `Your OTP is ${otp} from manav apps`,
      html: `
    <div style="font-family: Arial; padding: 20px; background-color: #f4f4f4;">
      <div style="max-width: 400px; margin: auto; background: white; padding: 20px; border-radius: 10px; text-align: center;">
        
        <h2 style="color: #333;">OTP Verification</h2>
        
        <p style="font-size: 16px; color: #555;">
          Your OTP code is:
        </p>
        
        <h1 style="color: #007bff; letter-spacing: 5px;">
          ${otp}
        </h1>
        
        <p style="font-size: 14px; color: #888;">
          This OTP is valid for 5 minutes.
        </p>
        
        <hr/>
        
        <p style="font-size: 12px; color: #aaa;">
          Manav Apps
        </p>

      </div>
    </div>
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

export const verify_purchase = async (req, res) => {
  try {
    const { course_id, userid } = req.body;

    const exists = await User.exists({
      _id: userid,
      $or: [{ ownCourses: course_id }, { courses: course_id }],
    });

    if (exists) {
      return res.json({
        purchased: true,
        message: "Course already purchased",
      });
    }

    return res.json({
      purchased: false,
      message: "Course not purchased",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, error: err.message });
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
 