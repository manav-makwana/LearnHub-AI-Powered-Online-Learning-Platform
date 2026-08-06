import redisClient from "../config/redis.js";
import { transporter } from "../config/mail.js";
import { generateOTP } from "../util/otp.js";
import bcrypt from "bcrypt";
import User from "../Models/user.js";
import axios from "axios";
import dotenv from "dotenv";
import Course from "../Models/course.js";
import Cart from "../Models/cart.js";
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

export const sendCoursePurchaseEmailCart = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const cart = await Cart.findOne({ user: userId }).populate({
      path: "courses.course",
      select: "title owner category language Dprice Oprice image",
      populate: {
        path: "owner",
        select: "username",
      },
    });

    console.log(cart);
    

    if (!cart || cart.courses.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No purchased courses found.",
      });
    }

    const courseRows = cart.courses
      .map(({ course }) => {
        return `
        <tr>
          <td style="padding:12px;border-bottom:1px solid #e5e7eb;">
            ${course.title}
          </td>

          <td style="padding:12px;border-bottom:1px solid #e5e7eb;">
            ${course.owner.username} ${course.owner.username}
          </td>

          <td style="padding:12px;border-bottom:1px solid #e5e7eb;">
            ${course.category}
          </td>

          <td style="padding:12px;border-bottom:1px solid #e5e7eb;">
            ₹${course.Dprice}
          </td>
        </tr>
        `;
      })
      .join("");

    const total = cart.courses.reduce(
      (sum, item) => sum + item.course.Dprice,
      0,
    );

    await transporter.sendMail({
      from: `"LearnHub" <${process.env.EMAIL}>`,
      to: user.email,
      subject: "🎉 Your LearnHub Purchase is Confirmed!",

      html: `
      <div style="font-family:Arial;background:#f4f7fb;padding:30px;">

        <div style="max-width:700px;margin:auto;background:#fff;border-radius:10px;overflow:hidden;">

          <div style="background:#2563eb;padding:30px;text-align:center;">
            <h1 style="color:#fff;margin:0;">LearnHub</h1>
            <p style="color:#dbeafe;margin-top:8px;">
              Purchase Confirmation
            </p>
          </div>

          <div style="padding:35px;">

            <h2>Congratulations ${user.username}! 🎉</h2>

            <p>
              Thank you for purchasing from <strong>LearnHub</strong>.
              Your payment was successful and the following course(s)
              have been added to your account.
            </p>

            <table
              width="100%"
              cellspacing="0"
              cellpadding="0"
              style="border-collapse:collapse;margin-top:25px;"
            >

              <thead>
                <tr style="background:#f3f4f6;">
                  <th style="padding:12px;text-align:left;">Course</th>
                  <th style="padding:12px;text-align:left;">Instructor</th>
                  <th style="padding:12px;text-align:left;">Category</th>
                  <th style="padding:12px;text-align:left;">Price</th>
                </tr>
              </thead>

              <tbody>
                ${courseRows}
              </tbody>

            </table>

            <h3 style="margin-top:25px;">
              Total Paid: ₹${total}
            </h3>

            <div style="text-align:center;margin:35px 0;">
              <a
                href="http://localhost:8080/explore"
                style="
                  background:#2563eb;
                  color:white;
                  text-decoration:none;
                  padding:14px 26px;
                  border-radius:6px;
                  display:inline-block;
                  font-weight:bold;
                "
              >
                Start Learning
              </a>
            </div>

            <p>
              We wish you success in your learning journey.
            </p>

            <p>
              <strong>Team LearnHub</strong>
            </p>

          </div>

        </div>

      </div>
      `,
    });

    return res.status(200).json({
      success: true,
      message: "Purchase confirmation email sent.",
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const sendCoursePurchaseEmail = async (req, res) => {
  try {
    const { userId, courseId } = req.params;

    const user = await User.findById(userId);
    const course = await Course.findById(courseId).populate(
      "owner",
      "username email",
    );

    await transporter.sendMail({
      from: `"LearnHub" <${process.env.EMAIL}>`,
      to: user.email,
      subject: `Enrollment Confirmed - ${course.title}`,
      text: `
        Hello ${user.username},

        Congratulations!

        Your purchase has been completed successfully.

        Course: ${course.title}
        Instructor: ${course.owner.username}
        Price: ₹${course.Dprice}

        You can now access your course from your LearnHub account.

        Thank you for learning with LearnHub!
              `,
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

        <table width="620" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 8px 25px rgba(0,0,0,.08);">

        <!-- Header -->
        <tr>
        <td align="center" style="background:#2563eb;padding:30px;">
            <h1 style="margin:0;color:#fff;">🎉 LearnHub</h1>
            <p style="margin-top:8px;color:#dbeafe;">
                Course Enrollment Successful
            </p>
        </td>
        </tr>

        <!-- Body -->
        <tr>
        <td style="padding:40px;">

        <h2 style="margin-top:0;color:#111827;">
        Congratulations, ${user.username}! 🎉
        </h2>

        <p style="color:#4b5563;font-size:16px;line-height:1.7;">
        Thank you for choosing <strong>LearnHub</strong>.
        Your payment has been received successfully, and you are now enrolled in the following course.
        </p>

        <table width="100%" cellpadding="10" cellspacing="0" style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;margin:30px 0;">

        <tr>
        <td width="35%" style="font-weight:bold;">Course</td>
        <td>${course.title}</td>
        </tr>

        <tr>
        <td style="font-weight:bold;">Instructor</td>
        <td>${course.owner.username}</td>
        </tr>

        <tr>
        <td style="font-weight:bold;">Category</td>
        <td>${course.category}</td>
        </tr>

        <tr>
        <td style="font-weight:bold;">course-content</td>
        <td>${course.mainContent}</td>
        </tr>

        <tr>
        <td style="font-weight:bold;">Price Paid</td>
        <td>₹${course.Dprice}</td>
        </tr>

        </table>

        <h3 style="color:#111827;">
        What's Next?
        </h3>

        <ul style="color:#4b5563;line-height:1.8;">
        <li>Start learning immediately from your dashboard.</li>
        <li>Watch lessons anytime at your own pace.</li>
        <li>Track your learning progress.</li>
        <li>Complete the course and earn your certificate (if available).</li>
        </ul>

       <div style="text-align:center;margin:35px 0;">
        <a
          href="http://localhost:8080/explore"
          style="
            background:#2563eb;
            color:#ffffff;
            padding:14px 28px;
            text-decoration:none;
            border-radius:6px;
            font-weight:bold;
            display:inline-block;
          "
        >
          Go to Explore Courses
        </a>
      </div>

        <p style="color:#4b5563;line-height:1.7;">
        We're excited to be part of your learning journey.
        If you have any questions, our support team is always here to help.
        </p>

        <p style="margin-top:30px;color:#111827;">
        Happy Learning!<br>
        <strong>Team LearnHub</strong>
        </p>

        </td>
        </tr>

        <!-- Footer -->
        <tr>
        <td align="center" style="background:#f9fafb;padding:25px;border-top:1px solid #e5e7eb;">

        <p style="margin:0;font-weight:bold;color:#374151;">
        LearnHub
        </p>

        <p style="margin-top:8px;color:#9ca3af;font-size:13px;">
        Thank you for learning with us.
        </p>

        <p style="margin-top:15px;color:#9ca3af;font-size:12px;">
        © ${new Date().getFullYear()} LearnHub. All rights reserved.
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

    return res.status(200).json({
      success: true,
      message: "Purchase confirmation email sent successfully.",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to send purchase confirmation email.",
      error: error.message,
    });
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
