import razorpay from "../config/razorpay.js";
import Course from "../Models/course.js";
import crypto from "crypto";
import Payment from "../Models/payment.js";
import CourseEnrollment from "../Models/CourseEnrollment.js";
import CoursePurchase from "../Models/coursePurchase.js";
import Cart from "../Models/cart.js";
import { emailQueue } from "../config/email.queue.js";

export const generateOrder = async (courseIds, purchaseType, userId) => {
  if (
    !Array.isArray(courseIds) ||
    courseIds.length === 0 ||
    !["buy_now", "cart"].includes(purchaseType)
  ) {
    return {
      success: false,
      statusCode: 400,
      message: "Invalid purchase request.",
    };
  }

  // Prevent duplicate course IDs.
  const uniqueIds = [...new Set(courseIds.map(String))];

  if (uniqueIds.length !== courseIds.length) {
    return {
      success: false,
      statusCode: 400,
      message: "Duplicate courses found.",
    };
  }

  // Fetch courses and use database prices.
  const courses = await Course.find({
    _id: { $in: uniqueIds },
  });

  if (courses.length !== uniqueIds.length) {
    return {
      success: false,
      statusCode: 400,
      message: "Some courses are unavailable.",
    };
  }

  // Prevent purchasing already enrolled courses.
  const existingEnrollments = await CourseEnrollment.find({
    user_id: userId,
    course_id: { $in: uniqueIds },
  });

  if (existingEnrollments.length > 0) {
    return {
      success: false,
      statusCode: 400,
      message: "Some courses are already enrolled.",
    };
  }

  const paymentCourses = courses.map((course) => ({
    course_id: course._id,
    price: course.Dprice,
  }));

  const total = courses.reduce((sum, course) => sum + course.Dprice, 0);

  if (!Number.isFinite(total) || total <= 0) {
    return {
      success: false,
      statusCode: 400,
      message: "Invalid course price.",
    };
  }

  const order = await razorpay.orders.create({
    amount: Math.round(total * 100),
    currency: "INR",
    receipt: `receipt_${Date.now()}`,
  });

  await Payment.create({
    user_id: userId,
    courses: paymentCourses,
    amount: order.amount,
    currency: order.currency,
    razorpay_order_id: order.id,
    purchase_type: purchaseType,
    status: "created",
  });

  return {
    success: true,
    statusCode: 200,
    message: "Order created successfully.",
    order,
  };
};

export const checkPayment = async ({
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
  userId,
}) => {
  const payment = await Payment.findOne({
    razorpay_order_id,
    user_id: userId,
  });

  if (!payment) {
    return {
      success: false,
      statusCode: 404,
      message: "Payment record not found.",
    };
  }

  // Prevent processing an already-paid order again.
  if (payment.status === "paid") {
    return {
      success: true,
      statusCode: 200,
      message: "Payment already verified.",
    };
  }

  // Verify Razorpay signature.
  const body = `${razorpay_order_id}|${razorpay_payment_id}`;

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest("hex");

  if (typeof razorpay_signature !== "string") {
    return {
      success: false,
      statusCode: 400,
      message: "Invalid payment signature.",
    };
  }

  const expectedBuffer = Buffer.from(expectedSignature, "hex");
  const receivedBuffer = Buffer.from(razorpay_signature, "hex");

  if (
    expectedBuffer.length !== receivedBuffer.length ||
    !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
  ) {
    return {
      success: false,
      statusCode: 400,
      message: "Invalid payment signature.",
    };
  }

  // Verify payment details directly with Razorpay.
  const razorpayPayment = await razorpay.payments.fetch(razorpay_payment_id);

  if (
    razorpayPayment.order_id !== payment.razorpay_order_id ||
    razorpayPayment.amount !== payment.amount ||
    razorpayPayment.currency !== payment.currency ||
    razorpayPayment.status !== "captured"
  ) {
    return {
      success: false,
      statusCode: 400,
      message: "Payment not captured or details mismatch.",
    };
  }

  // Update payment record.
  payment.razorpay_payment_id = razorpay_payment_id;
  payment.status = "paid";

  await payment.save();

  // Create purchase and enrollment records.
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

  // Handle post-purchase actions.
  if (payment.purchase_type === "buy_now") {
    await emailQueue.add(
      "single-course-purchase-email",
      {
        userId: payment.user_id,
        courseId: payment.courses[0]?.course_id,
      },
      {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 5000,
        },
      },
    );
  }

  if (payment.purchase_type === "cart") {
    const cart = await Cart.findOne({
      user: payment.user_id,
    });

    if (cart) {
      cart.courses = [];
      await cart.save();
    }

    const courseIds = payment.courses.map((course) => course.course_id);

    await emailQueue.add(
      "coursecart-purchase-email",
      {
        userId: payment.user_id,
        courseIds,
      },
      {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 5000,
        },
      },
    );
  }

  return {
    success: true,
    statusCode: 200,
    message: "Payment successful. Course enrolled!",
  };
};

export const courseStatus = async (course_id, userId) => {
  const existCourse = await CourseEnrollment.findOne({
    user_id: userId,
    course_id,
  });

  return {
    success: Boolean(existCourse),
    purchase: Boolean(existCourse),
    statusCode: 200,
  };
};

export const coursePurchaseHistory = async (userId) => {
  const userCourses = await CoursePurchase.find({
    user_id: userId,
  }).populate("course_id");

  const courseDetails = userCourses
    .filter((item) => item.course_id)
    .map((item) => item.course_id);

  return {
    success: true,
    history: courseDetails,
    statusCode: 200,
  };
};
