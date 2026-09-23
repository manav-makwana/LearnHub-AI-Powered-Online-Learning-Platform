import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

import { transporter } from "../config/mail.js";

export const sendWelcomeEmail = async ({ email, name }) => {
  const mailOptions = {
    from: `"LearnHub" <${process.env.EMAIL}>`,
    to: email,
    subject: "Welcome to LearnHub!",
    html: `
      <div style="
        font-family: Arial, sans-serif;
        max-width: 600px;
        margin: auto;
        padding: 30px;
        background: #f5f7fa;
      ">
        
        <div style="
          background: white;
          padding: 30px;
          border-radius: 12px;
        ">

          <h1 style="margin-bottom: 10px;">
            Welcome to LearnHub, ${name}!
          </h1>

          <p style="font-size: 16px; line-height: 1.6;">
            Your account has been successfully created.
          </p>

          <p style="font-size: 16px; line-height: 1.6;">
            You can now explore courses, learn from instructors,
            track your progress, and continue building your skills.
          </p>

          <div style="text-align: center; margin: 30px 0;">
            <a
              href="${process.env.FRONTEND_URL}/explore"
              style="
                display: inline-block;
                padding: 12px 24px;
                background: #2563eb;
                color: white;
                text-decoration: none;
                border-radius: 6px;
                font-weight: bold;
              "
            >
              Explore Courses
            </a>
          </div>

          <p style="font-size: 14px; color: #666;">
            If you did not create this account, please contact our support team.
          </p>

          <hr style="border: none; border-top: 1px solid #eee;">

          <p style="font-size: 13px; color: #888;">
            © ${new Date().getFullYear()} LearnHub. All rights reserved.
          </p>

        </div>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};
