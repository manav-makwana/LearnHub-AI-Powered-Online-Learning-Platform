import mongoose from "mongoose";

const coursePurchaseSchema = new mongoose.Schema(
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

    payment_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
      required: true,
    },

    enrolled_at: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);

coursePurchaseSchema.index({ user_id: 1, course_id: 1 }, { unique: true });

const CoursePurchase = mongoose.model("CoursePurchase", coursePurchaseSchema);

export default CoursePurchase;
