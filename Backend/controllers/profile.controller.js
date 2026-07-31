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
