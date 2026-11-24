import { deleteS3Object } from "../util/deleteS3Object.js";
import User from "../Models/user.js";

export const userProfile = async (id) => {
  const fetchprofile = await User.findById(id);

  if (!fetchprofile) {
    return {
      success: false,
      message: "profile not found",
      statusCode: 404,
    };
  }
  return {
    fetchprofile,
    success: true,
    message: "profile found",
    statusCode: 200,
  };
};

export const profileUpdate = async (userData, id) => {
  const user = await User.findById(id);

  if (!user) {
    return {
      success: false,
      statusCode: 400,
      message: "User not found",
    };
  }

  if (user.profileImage && user.profileImage !== userData.profileImage) {
    await deleteS3Object(user.profileImage);
  }

  user.fullname = {
    firstname: userData.firstname,
    lastname: userData.lastname,
    middlename: userData.middlename,
  };

  user.bio = userData.bio;
  user.number = userData.number;
  user.gender = userData.gender;
  user.birthDate = userData.birthDate;
  user.address = userData.address;
  user.profileImage = userData.profileImage;

  await user.save();

  return {
    success: true,
    statusCode: 200,
    message: "Profile updated successfully",
  };
};

export const removeUserImage = async (userid, imageUrl) => {
  if (!userid || !imageUrl) {
    return {
      success: false,
      statusCode: 400,
      message: "userid and imageUrl are required",
    };
  }

  const key = imageUrl;

  const result = await deleteS3Object(key);

  if (!result.success) {
    return {
      success: false,
      statusCode: 500,
      message: result.message,
    };
  }

  const user = await User.findById(userid);
  user.profileImage = "";
  await user.save();
  return {
    success: true,
    statusCode: 200,
    message: "remove profile Image successfully",
  };
};
