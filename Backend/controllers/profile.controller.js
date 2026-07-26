import User from "../Models/user.js";
import Course from "../Models/course.js";

import { DeletePublicId, GivePublicId } from "../util/CloudnaryDelete.js";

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

    let profileImage = user.profileImage;

    if (req.files?.profileImage?.length > 0) {
      profileImage = req.files?.profileImage?.[0]?.path || "";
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
  try {
    const { imageUrl, userid } = req.query;
    console.log(imageUrl);

    const user = await User.findById(userid);

    if (user) {
      user.profileImage = "";
      await user.save();
    }

    const publicId = GivePublicId(imageUrl);
    const result = await DeletePublicId(publicId);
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

export const addtowishlist = async (req, res) => {
  try {
    const { id: course_id, userid } = req.params;

    const course = await Course.findById(course_id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    const user = await User.findById(userid);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.wishlist.some((id) => id.toString() === course_id)) {
      return res
        .status(400)
        .json({ success: false, message: "Course already in wishlist" });
    }

    user.wishlist.push(course_id);
    await user.save();

    res
      .status(200)
      .json({ success: true, message: "Added to wishlist successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const removefromwishlist = async (req, res) => {
  try {
    const { id: course_id, userid } = req.params;

    const user = await User.findById(userid);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (!user.wishlist.some((id) => id.toString() === course_id)) {
      return res
        .status(400)
        .json({ success: false, message: "Course not in wishlist" });
    }

    user.wishlist.pull(course_id);
    await user.save();

    res
      .status(200)
      .json({ success: true, message: "Removed from wishlist successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
