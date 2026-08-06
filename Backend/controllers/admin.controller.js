import User from "../Models/user.js";
import Course from "../Models/course.js";
import Cart from "../Models/cart.js";
import Wishlist from "../Models/wishlist.js";
import { deleteS3Object } from "../util/deleteS3Object.js";
import { deleteFolder } from "../util/deleteFolder.js";

export const alluser = async (req, res) => {
  console.log(req.query);

  try {
    const { search, page = 1, limit = 15 } = req.query;

    let filter = {};

    if (search) {
      filter.$or = [
        { username: { $regex: search, $options: "i" } },
        { "fullname.firstname": { $regex: search, $options: "i" } },
        { "fullname.middlename": { $regex: search, $options: "i" } },
        { "fullname.lastname": { $regex: search, $options: "i" } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const alluser = await User.find(filter)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    const total = await Course.countDocuments(filter);

    res.status(200).json({ alluser, total });
  } catch (error) {
    console.log("server error" + error);
  }
};

export const deleteuser = async (req, res) => {
  const { id } = req.params;
  try {
    const deleteuser = await User.findByIdAndDelete(id);
    await Cart.findOneAndDelete({ user: id });
    await Wishlist.findOneAndDelete({ user: id });
    await deleteFolder(`profileImage/${id}`);

    if (deleteuser) {
      return res.json({
        success: true,
      });
    }
  } catch (error) {
    console.log("server error" + error);
  }
};

export const edituser = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      username,
      email,
      firstname,
      middlename,
      lastname,
      number,
      gender,
      birthDate,
      address,
      bio,
      role,
      profileImage,
    } = req.body;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Delete old image only if a new one is provided
    if (
      profileImage &&
      user.profileImage &&
      profileImage !== user.profileImage
    ) {
      await deleteS3Object(user.profileImage);
    }

    user.username = username;
    user.email = email;
    user.fullname = {
      firstname,
      middlename,
      lastname,
    };
    user.number = number ? parseInt(number) : "";
    user.gender = gender;
    user.birthDate = birthDate;
    user.address = address;
    user.bio = bio;
    user.role = role;

    if (profileImage) {
      user.profileImage = profileImage;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};
