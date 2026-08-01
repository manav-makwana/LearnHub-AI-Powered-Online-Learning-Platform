import mongoose, { Schema } from "mongoose";

const userSchema = mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    courses: [
      {
        type: Schema.Types.ObjectId,
        ref: "Course",
      },
    ],
    ownCourses: [
      {
        type: Schema.Types.ObjectId,
        ref: "Course",
      },
    ],
    profileImage: {
      type: String,
    },
    fullname: {
      firstname: {
        type: String,
      },
      middlename: {
        type: String,
      },
      lastname: {
        type: String,
      },
    },
    number: {
      type: Number,
    },
    gender: {
      type: String,
    },
    birthDate: {
      type: Date,
    },
    address: {
      type: String,
    },
    bio: {
      type: String,
    },
    wishlist: [
      {
        type: Schema.Types.ObjectId,
        ref: "Course",
      },
    ],
    cartIds: [
      {
        type: Schema.Types.ObjectId,
        ref: "Course",
      },
    ],
    role: {
      type: String,
      enum: ["User", "Admin"],
      default: "User",
      required: true,
    },
  },
  { timestamps: true },
);

const User = mongoose.model("User", userSchema);
export default User;
