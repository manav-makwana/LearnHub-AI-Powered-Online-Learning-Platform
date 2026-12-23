import {
  checkPayment,
  courseStatus,
  coursePurchaseHistory,
  generateOrder,
} from "../services/payment.service.js";

export const createOrder = async (req, res) => {
  try {
    const { courseIds, purchaseType } = req.body;
    const userId = req.user._id;

    const result = await generateOrder(courseIds, purchaseType, userId);

    return res.status(result.statusCode).json({
      success: result.success,
      message: result.message,
      ...(result.order && { order: result.order }),
    });
  } catch (error) {
    console.error("Server-side payment create order error:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    const userId = req.user._id;

    const result = await checkPayment({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      userId,
    });

    return res.status(result.statusCode).json({
      success: result.success,
      message: result.message,
    });
  } catch (error) {
    console.error("Server-side verify payment failed:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const coursePurchaseStatus = async (req, res) => {
  try {
    const { course_id } = req.body;
    const userId = req.user._id;

    const result = await courseStatus(course_id, userId);

    return res.status(result.statusCode).json({
      success: result.success,
      purchase: result.purchase,
    });
  } catch (error) {
    console.error("Server-side fetch course purchase status failed:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const purchaseHistory = async (req, res) => {
  try {
    const userId = req.user._id;

    const result = await coursePurchaseHistory(userId);

    return res.status(result.statusCode).json({
      success: result.success,
      history: result.history,
    });
  } catch (error) {
    console.error("Server-side fetch purchase history failed:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};
