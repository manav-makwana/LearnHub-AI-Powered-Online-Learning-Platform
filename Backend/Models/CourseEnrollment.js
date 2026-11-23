import mongoose from "mongoose";

const courseEnrollmentSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    course_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },

    enrolled_at: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);

courseEnrollmentSchema.index({ user_id: 1, course_id: 1 }, { unique: true });

const CourseEnrollment = mongoose.model(
  "CourseEnrollment",
  courseEnrollmentSchema,
);

export default CourseEnrollment;
