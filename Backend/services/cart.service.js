import Cart from "../Models/cart.js";
import Course from "../Models/course.js";

export const addCart = async (courseId, userId) => {
  const course = await Course.findById(courseId);

  if (!course) {
    return {
      success: false,
      statusCode: 404,
      message: "Course not found.",
    };
  }

  let cart = await Cart.findOne({ user: userId });

  if (!cart) {
    cart = new Cart({
      user: userId,
      courses: [],
    });
  }

  const exists = cart.courses.some(
    (item) => item.course.toString() === courseId,
  );

  if (exists) {
    return {
      success: false,
      statusCode: 409,
      message: "Course already in cart.",
    };
  }

  cart.courses.push({ course: courseId });

  await cart.save();

  return {
    success: true,
    statusCode: 200,
    message: "Course added to cart.",
  };
};

export const removeInCart = async (courseId, userId) => {
  const cart = await Cart.findOne({ user: userId });

  if (!cart) {
    return {
      success: false,
      statusCode: 404,
      message: "Cart not found.",
    };
  }

  const initialLength = cart.courses.length;

  cart.courses = cart.courses.filter(
    (item) => item.course.toString() !== courseId,
  );

  if (initialLength === cart.courses.length) {
    return {
      success: false,
      statusCode: 404,
      message: "Course not found in cart.",
    };
  }

  await cart.save();

  return {
    success: true,
    statusCode: 200,
    message: "Course removed from cart.",
  };
};

export const cartStatus = async (courseId, userId) => {
  const cart = await Cart.findOne({ user: userId });

  const inCart = cart
    ? cart.courses.some((item) => item.course.toString() === courseId)
    : false;

  return {
    success: true,
    statusCode: 200,
    inCart,
  };
};

export const retriveCart = async (userId) => {
  const cart = await Cart.findOne({ user: userId }).populate("courses.course");

  return {
    success: true,
    statusCode: 200,
    cart: cart || { courses: [] },
  };
};
