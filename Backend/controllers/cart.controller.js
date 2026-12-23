import {
  addCart,
  removeInCart,
  cartStatus,
  retriveCart,
} from "../services/cart.service.js";

export const addToCart = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    const result = await addCart(courseId, userId);

    return res.status(result.statusCode).json({
      success: result.success,
      message: result.message,
    });
  } catch (error) {
    console.error("Add Cart Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

export const removeFromCart = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    const result = await removeInCart(courseId, userId);

    return res.status(result.statusCode).json({
      success: result.success,
      message: result.message,
    });
  } catch (error) {
    console.error("Remove Cart Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

export const getCartStatus = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    const result = await cartStatus(courseId, userId);

    return res.status(result.statusCode).json({
      success: result.success,
      inCart: result.inCart,
    });
  } catch (error) {
    console.error("Cart Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

export const getCart = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await retriveCart(userId);

    return res.status(result.statusCode).json({
      success: result.success,
      cart: result.cart,
    });
  } catch (error) {
    console.error("Get Cart Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
