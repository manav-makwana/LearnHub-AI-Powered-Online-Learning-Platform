import User from "../Models/user.js";
import Course from "../Models/course.js";
import { deleteS3Object } from "../util/deleteS3Object.js";

export const getprofile = async (req, res) => {
  try {
    const { id } = req.params;
    const fetchprofile = await User.findById(id);
    return res.status(200).json(fetchprofile);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

export const updateprofile = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      firstname,
      lastname,
      middlename,
      bio,
      profileImage,
      number,
      gender,
      birthDate,
      address,
    } = req.body;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (user.profileImage && user.profileImage !== profileImage) {
      await deleteS3Object(user.profileImage);
    }

    user.fullname = {
      firstname,
      lastname,
      middlename,
    };

    user.bio = bio;
    user.number = number;
    user.gender = gender;
    user.birthDate = birthDate;
    user.address = address;
    user.profileImage = profileImage;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const removeimage = async (req, res) => {
  console.log(req);

  try {
    const { userid, imageUrl } = req.query;

    console.log(userid, imageUrl);

    if (!userid || !imageUrl) {
      return res.status(400).json({
        success: false,
        message: "userid and imageUrl are required",
      });
    }

    // imageUrl contains:
    // profile/689d123456789abcdef/1753982342342-avatar.jpg

    const key = imageUrl;

    const result = await deleteS3Object(key);
    console.log(result);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: result.message,
      });
    }

    const user = await User.findById(userid);
    user.profileImage = "";
    await user.save();

    if (result.success) {
      return res.status(200).json({
        success: true,
        message: result.message,
      });
    } else {
      res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

