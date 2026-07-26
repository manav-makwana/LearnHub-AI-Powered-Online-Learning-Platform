import mongoose, { Schema } from "mongoose";

const historySchema = new mongoose.Schema(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    courses: [
      {
        course_id: {
          type: Schema.Types.ObjectId,
          ref: "Course",
          required: true,
        },
        purchasedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  { timestamps: true }
);

const History = mongoose.model("History", historySchema);

export default History;