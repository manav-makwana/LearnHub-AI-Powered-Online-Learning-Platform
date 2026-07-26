import User from "../Models/user.js";
import Course from "../Models/course.js"

export const alluser = async (req, res) => {
  try {
    const alluser = await User.find({});
    res.json(alluser);
  } catch (error) {
    console.log("server error" + error);
  }
};

export const deleteuser = async (req, res) => {
  const { id } = req.params;
  try {
    const deleteuser = await User.findByIdAndDelete(id);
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
    console.log(req.body);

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
    } = req.body;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // old image
    let profileImage = user.profileImage;

    // new image
    if (req.file) {
      profileImage = req.file.path;
    }

    // update fields
    user.username = username;
    user.email = email;

    user.fullname = {
      firstname,
      middlename,
      lastname,
    };

    user.number = parseInt(number) || "";
    user.gender = gender || "";
    user.birthDate = birthDate || "";
    user.address = address || "";
    user.bio = bio || "";
    user.role = role || "";

    user.profileImage = profileImage || "";

    await user.save();

    return res.status(200).json({
      message: "User updated successfully",
      success: true,
    });
  } catch (error) {
    console.log("server error:", error);

    return res.status(500).json({
      message: "Server Error",
    });
  }
};

export const deletecourse = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedCourse = await Course.findByIdAndDelete(id);

    if (!deletedCourse) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Course deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error in deleting",
      error: error.message,
    });
  }
};
