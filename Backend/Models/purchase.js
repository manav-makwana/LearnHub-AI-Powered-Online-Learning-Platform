import mongoose, { Schema } from "mongoose";

const purchaseSchema = mongoose.Schema(
  {
    course_id: {
      type: String,
      required: true,
      unique: true,
    },
    users_id: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true },
);

const Purchase = mongoose.model("Purchase", purchaseSchema);

export default Purchase;
