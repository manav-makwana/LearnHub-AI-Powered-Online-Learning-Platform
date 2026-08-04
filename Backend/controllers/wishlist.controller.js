import Course from "../Models/course.js";
import User from "../Models/user.js";
import Wishlist from "../Models/wishlist.js";

export const addtowishlist = async (req, res) => {
  try {
    const { id: courseId, userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "user not found.",
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    let wishlist = await Wishlist.findOne({ user: userId });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        user: userId,
        courses: [],
      });
    }

    const exists = wishlist.courses.some(
      (item) => item.course.toString() === courseId,
    );

    if (exists) {
      return res.status(400).json({
        success: false,
        message: "Course already in wishlist.",
      });
    }

    wishlist.courses.push(courseId);

    await wishlist.save();

    return res.status(200).json({
      success: true,
      message: "Course added to wishlist.",
      wishlist,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const removefromwishlist = async (req, res) => {
  try {
    const { id: courseId, userId } = req.params;


    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "user not found.",
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    let wishlist = await Wishlist.findOne({ user: userId });


    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: "wishlist not found.",
      });
    }

    wishlist.courses = wishlist?.courses?.filter(
      (item) => item?.toString() !== courseId,
    );

    await wishlist.save();


    return res.status(200).json({
      success: true,
      message: "Course removed from wishlist.",
      wishlist,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const getWishlistStatus = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    const wishlist = await Wishlist.findOne({ user: userId });

    if (!wishlist) {
      return res.status(200).json({
        success: true,
        inwishlist: false,
      });
    }

    const inwishlist = wishlist?.courses?.some(
      (item) => item?.toString() === courseId,
    );

    return res.status(200).json({
      success: true,
      inwishlist,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const getWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user.id }).populate({
      path: "courses",
    });

    return res.status(200).json({
      success: true,
      wishlist: wishlist || { courses: [] },
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};
