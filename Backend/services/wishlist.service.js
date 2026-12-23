import Course from "../Models/course.js";
import User from "../Models/user.js";
import Wishlist from "../Models/wishlist.js";

export const addToWishlist = async (courseId, userId) => {
  const user = await User.findById(userId);

  if (!user) {
    return {
      success: false,
      statusCode: 404,
      message: "User not found.",
    };
  }

  const course = await Course.findById(courseId);

  if (!course) {
    return {
      success: false,
      statusCode: 404,
      message: "Course not found.",
    };
  }

  let wishlist = await Wishlist.findOne({ user: userId });

  if (!wishlist) {
    wishlist = await Wishlist.create({
      user: userId,
      courses: [],
    });
  }

  const exists = wishlist.courses.some(
    (item) =>
      item.course?.toString() === courseId || item.toString() === courseId,
  );

  if (exists) {
    return {
      success: false,
      statusCode: 400,
      message: "Course already in wishlist.",
    };
  }

  wishlist.courses.push(courseId);
  await wishlist.save();

  return {
    success: true,
    statusCode: 200,
    message: "Course added to wishlist.",
    wishlist,
  };
};

export const removeFromWishlist = async (courseId, userId) => {
  const user = await User.findById(userId);

  if (!user) {
    return {
      success: false,
      statusCode: 404,
      message: "User not found.",
    };
  }

  const course = await Course.findById(courseId);

  if (!course) {
    return {
      success: false,
      statusCode: 404,
      message: "Course not found.",
    };
  }

  const wishlist = await Wishlist.findOne({ user: userId });

  if (!wishlist) {
    return {
      success: false,
      statusCode: 404,
      message: "Wishlist not found.",
    };
  }

  wishlist.courses = wishlist.courses.filter(
    (item) => item.toString() !== courseId,
  );

  await wishlist.save();

  return {
    success: true,
    statusCode: 200,
    message: "Course removed from wishlist.",
    wishlist,
  };
};

export const getWishlistStatus = async (courseId, userId) => {
  const wishlist = await Wishlist.findOne({ user: userId });

  const inwishlist = wishlist
    ? wishlist.courses.some((item) => item.toString() === courseId)
    : false;

  return {
    success: true,
    statusCode: 200,
    inwishlist,
  };
};

export const getWishlist = async (userId) => {
  const wishlist = await Wishlist.findOne({ user: userId }).populate({
    path: "courses",
  });

  return {
    success: true,
    statusCode: 200,
    wishlist: wishlist || { courses: [] },
  };
};
