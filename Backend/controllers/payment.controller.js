import razorpay from "../config/razorpay.js";
import Course from "../Models/course.js";
import crypto from "crypto";
import Payment from "../Models/payment.js";
import CourseEnrollment from "../Models/CourseEnrollment.js";
import CoursePurchase from "../Models/coursePurchase.js";
import Cart from "../Models/cart.js";

export const createOrder = async (req, res) => {
  try {
    const { courseIds, purchaseType } = req.body;

    if (
      !Array.isArray(courseIds) ||
      courseIds.length === 0 ||
      !["buy_now", "cart"].includes(purchaseType)
    ) {
      return res.status(400).json({
        message: "Invalid purchase request",
      });
    }

    // Prevent duplicate course IDs
    const uniqueIds = [...new Set(courseIds.map(String))];

    if (uniqueIds.length !== courseIds.length) {
      return res.status(400).json({
        message: "Duplicate courses found",
      });
    }

    // Validate and fetch courses
    const courses = await Course.find({
      _id: { $in: uniqueIds },
    });

    if (courses.length !== uniqueIds.length) {
      return res.status(400).json({
        message: "Some courses are unavailable",
      });
    }

    // Prevent purchasing already enrolled courses
    const existingEnrollments = await CourseEnrollment.find({
      user_id: req.user._id,
      course_id: { $in: uniqueIds },
    });

    if (existingEnrollments.length > 0) {
      return res.status(400).json({
        message: "Some courses are already enrolled",
      });
    }

    // Calculate total using database prices
    const paymentCourses = courses.map((course) => ({
      course_id: course._id,
      price: course.Dprice,
    }));

    const total = courses.reduce((sum, course) => sum + course.Dprice, 0);

    const order = await razorpay.orders.create({
      amount: Math.round(total * 100),
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    await Payment.create({
      user_id: req.user._id,
      courses: paymentCourses,
      amount: order.amount,
      currency: order.currency,
      razorpay_order_id: order.id,
      purchase_type: purchaseType,
      status: "created",
    });

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.log(error.message);

    return res.status(500).json({
      message: error.message,
    });
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    // 1. Find payment record
    const payment = await Payment.findOne({
      razorpay_order_id,
      user_id: req.user._id,
    });

    if (!payment) {
      return res.status(404).json({
        message: "Payment record not found",
      });
    }

    // 2. Prevent duplicate purchase
    if (payment.status === "paid") {
      return res.status(200).json({
        success: true,
        message: "Payment already verified",
      });
    }

    // 3. Verify signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (
      typeof razorpay_signature !== "string" ||
      !crypto.timingSafeEqual(
        Buffer.from(expectedSignature),
        Buffer.from(razorpay_signature),
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    // 4. Fetch payment details from Razorpay
    const razorpayPayment = await razorpay.payments.fetch(razorpay_payment_id);

    if (
      razorpayPayment.order_id !== payment.razorpay_order_id ||
      razorpayPayment.amount !== payment.amount ||
      razorpayPayment.currency !== payment.currency ||
      razorpayPayment.status !== "captured"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment not captured or details mismatch",
      });
    }

    // 5. Update Payment
    payment.razorpay_payment_id = razorpay_payment_id;
    payment.status = "paid";

    await payment.save();

    if (payment?.purchase_type == "cart") {
      const cart = await Cart.findOne({ user: payment.user_id });
      cart.courses = [];
      await cart.save();
    }

    for (const item of payment.courses) {
      await CoursePurchase.create({
        user_id: payment.user_id,
        course_id: item.course_id,
        payment_id: payment._id,
        timestamp: new Date(),
      });

      await CourseEnrollment.create({
        user_id: payment.user_id,
        course_id: item.course_id,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Payment successful. Course enrolled!",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const coursePurchaseStatus = async (req, res) => {
  const { course_id } = req.body;

  const existCourse = await CourseEnrollment.findOne({
    user_id: req.user._id,
    course_id: course_id,
  });

  if (!existCourse) {
    return res.status(200).json({
      success: true,
      purchase: false,
    });
  }

  return res.status(200).json({
    success: true,
    purchase: true,
  });
};

export const purchaseHistory = async (req, res) => {
  let userCourses = await CoursePurchase.find({
    user_id: req.user._id,
  }).populate("course_id");

  const courseDetails = userCourses.map((course) => course.course_id);

  return res.status(200).json({
    success: true,
    history: courseDetails,
  });
};
