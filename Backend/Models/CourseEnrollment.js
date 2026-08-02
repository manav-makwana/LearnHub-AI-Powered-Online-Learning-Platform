import mongoose, { Schema } from "mongoose";

const purchaseSchema = mongoose.Schema(
  {
    course_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      unique: true,
    },
    users_id: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true },
);

const CourseEnrollment = mongoose.model("CourseEnrollment", purchaseSchema);

export default CourseEnrollment;
