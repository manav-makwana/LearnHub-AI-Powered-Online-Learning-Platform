import User from "../Models/user.js";
import Course from "../Models/course.js";
import { deleteFolder } from "../util/deleteFolder.js";
import Cart from "../Models/cart.js";
import Wishlist from "../Models/wishlist.js";
import { deleteS3Object } from "../util/deleteS3Object.js";
import { AbacStatus$ } from "@aws-sdk/client-s3";

export const fetchAllUser = async ({ search, page, limit }) => {
  let filter = {};

  if (search) {
    filter.$or = [
      { username: { $regex: search, $options: "i" } },
      { "fullname.firstname": { $regex: search, $options: "i" } },
      { "fullname.middlename": { $regex: search, $options: "i" } },
      { "fullname.lastname": { $regex: search, $options: "i" } },
    ];
  }

  const alluser = await User.find(filter)
    .skip((page - 1) * limit)
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
  const total = await Course.countDocuments(filter);

  return {
    statusCode: 200,
    success: true,
    alluser,
    total,
    message: "successfullt fetch all users",
  };
};

export const deleteUser = async ({ id }) => {
  const deleteuser = await User.findByIdAndDelete(id);

  if (!deleteuser) {
    return {
      statusCode: 500,
      success: false,
      message: "failed to delete user",
    };
  }
  await Cart.findOneAndDelete({ user: id });
  await Wishlist.findOneAndDelete({ user: id });
  await deleteFolder(`profileImage/${id}`);

  if (deleteuser) {
    return {
      statusCode: 200,
      success: true,
      message: "delete user successfully",
    };
  }

  return {
    statusCode: 500,
    success: false,
    message: "failed to delete user",
  };
};

export const editUser = async (userDetails, id) => {
  const user = await User.findById(id);

  if (!user) {
    return {
      success: false,
      message: "User not found",
      statusCode: 404,
    };
  }

  // Delete old image only if a new one is provided
  if (
    userDetails?.profileImage &&
    user.profileImage &&
    userDetails?.profileImage !== user.profileImage
  ) {
    await deleteS3Object(user.profileImage);
  }

  user.username = userDetails?.username;
  user.email = userDetails?.email;
  user.fullname = {
    firstname: userDetails.fullname.firstname,
    middlename: userDetails.fullname.middlename,
    lastname: userDetails.fullname.lastname,
  };
  user.number = userDetails?.number ? parseInt(userDetails?.number) : "";
  user.gender = userDetails?.gender;
  user.birthDate = userDetails?.birthDate;
  user.address = userDetails?.address;
  user.bio = userDetails?.bio;
  user.role = userDetails?.role;

  if (userDetails?.profileImage) {
    user.profileImage = userDetails?.profileImage;
  }

  await user.save();

  return {
    success: true,
    message: "edit user successfully",
    statusCode: 200,
  };
};
