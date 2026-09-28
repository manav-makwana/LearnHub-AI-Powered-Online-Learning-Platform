import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import { Worker } from "bullmq";

import { redis } from "../config/redis.js";
import {
  sendWelcomeEmail,
  sendCoursePurchaseEmail,
  sendCartPurchaseEmail,
} from "../services/email.service.js";

import User from "../Models/user.js";
import Course from "../Models/course.js";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected for email worker");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
};

await connectDB();

const worker = new Worker(
  "email",

  async (job) => {
    console.log("Processing job:", job.name);

    if (job.name === "welcome-email") {
      await sendWelcomeEmail(job.data);
    }
    if (job.name === "single-course-purchase-email") {
      const { userId, courseId } = job.data;

      const user = await User.findById(userId);

      if (!user) {
        throw new Error(`User not found: ${userId}`);
      }

      const course = await Course.findById(courseId).populate(
        "owner",
        "username email",
      );

      if (!course) {
        throw new Error(`Course not found: ${courseId}`);
      }

      await sendCoursePurchaseEmail(user, course);
    }
    if (job.name === "coursecart-purchase-email") {
      const { userId, courseIds } = job.data;

      const user = await User.findById(userId);

      if (!user) {
        throw new Error(`User not found: ${userId}`);
      }

      const courses = await Course.find({
        _id: { $in: courseIds },
      }).populate({
        path: "owner",
        select: "username",
      });

      if (!courses.length) {
        throw new Error("No purchased courses found");
      }

      console.log(courses);
      

      await sendCartPurchaseEmail(user, courses);
    }
  },

  {
    connection: redis,
    concurrency: 5,
  },
);

worker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.log(`Job ${job?.id} failed`);
  console.error(err);
});

worker.on("error", (err) => {
  console.error("Worker error:", err);
});
