import Cart from "../Models/cart.js";
import Course from "../Models/course.js";
import User from "../Models/user.js";

export const addToCart = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    console.log(courseId);

    // Check course exists
    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    // Create cart if doesn't exist
    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
      cart = await Cart.create({
        user: userId,
        courses: [],
      });
    }

    // Check already in cart
    const exists = cart.courses.some(
      (item) => item.course.toString() === courseId,
    );

    if (exists) {
      return res.status(400).json({
        success: false,
        message: "Course already in cart.",
      });
    }

    cart.courses.push({
      course: courseId,
    });

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Course added to cart.",
      cart,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const removeFromCart = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    const cart = await Cart.findOne({ user: userId });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found.",
      });
    }

    cart.courses = cart.courses.filter(
      (item) => item.course.toString() !== courseId,
    );

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Course removed from cart.",
      cart,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const getCartStatus = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    const cart = await Cart.findOne({ user: userId });

    if (!cart) {
      return res.status(200).json({
        success: true,
        inCart: false,
      });
    }

    const inCart = cart.courses.some(
      (item) => item.course.toString() === courseId,
    );

    return res.status(200).json({
      success: true,
      inCart,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id }).populate({
      path: "courses.course",
      select: "title image created_by Dprice Oprice",
    });

    return res.status(200).json({
      success: true,
      cart: cart || { courses: [] },
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const removeCart = async (req, res) => {
  try {
    const { userid } = req.params;

    console.log(userid);
    
    const cart = await Cart.findOne({
      user: userid,
    });

    const user = await User.findById(userid);

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "cart not found .",
      });
    }

    console.log(user);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "user not found .",
      });
    }

    for (const courseId of cart.courses) {
      user.courses.push(courseId);
    }

    await user.save();

    cart.courses = [];

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Course removed from cart successfully.",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
