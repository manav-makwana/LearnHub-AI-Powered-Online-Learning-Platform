import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { transporter } from "../config/mail.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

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

export const sendCoursePurchaseEmail = async (user, course) => {
  try {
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
  } catch (error) {
    console.error(error);
  }
};

export const sendCartPurchaseEmail = async (user, courses) => {
  try {
    console.log(courses);

    const courseRows = courses
      .map((course) => {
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

    const total = courses.reduce((sum, course) => sum + course.Dprice, 0);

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
  } catch (err) {
    console.error(err);
  }
};
