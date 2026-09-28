import PurchaseHistory from "../Models/purchaseHistory.js";
import User from "../Models/user.js";
import Course from "../Models/course.js";
import Cart from "../Models/cart.js";
import CourseEnrollment from "../Models/CourseEnrollment.js";
import { emailQueue } from "../config/email.queue.js";

export const buycourse = async (req, res) => {
  try {
    const { course_id, userid } = req.body;

    // Check if already purchased
    const user = await User.findById(userid);

    if (user.ownCourses.includes(course_id)) {
      return res.status(400).json({
        success: false,
        message: "Course already purchased",
      });
    }

    // Add course to user's purchased courses
    await User.findByIdAndUpdate(userid, {
      $addToSet: {
        ownCourses: course_id,
      },
    });

    // Save purchase history
    await PurchaseHistory.findOneAndUpdate(
      { user_id: userid },
      {
        $push: {
          courses: {
            course_id,
            purchasedAt: new Date(),
          },
        },
      },
      {
        upsert: true,
        new: true,
      },
    );

    // Add user to course enrollment
    await CourseEnrollment.findOneAndUpdate(
      { course_id },
      {
        $addToSet: {
          users_id: userid,
        },
      },
      {
        upsert: true,
        new: true,
      },
    );

    await emailQueue.add(
      "single-course-purchase-email",
      {
        userId: userid,
        courseId: course_id,
      },
      {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 5000,
        },
      },
    );

    return res.status(200).json({
      success: true,
      message: "Course purchased successfully",
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getPurchaseHistory = async (req, res) => {
  try {
    const { userId } = req.params;

    const history = await PurchaseHistory.findOne({ user_id: userId }).populate(
      "courses.course_id",
    );

    if (!history) {
      return res.status(200).json({
        success: true,
        history: [],
      });
    }

    return res.status(200).json({
      success: true,
      history: history.courses,
    });
  } catch (error) {
    console.error("Get Purchase History Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch purchase history",
    });
  }
};

export const purchaseStatus = async (req, res) => {
  try {
    const { course_id, userid } = req.body;

    const exists = await User.exists({
      _id: userid,
      $or: [{ ownCourses: course_id }, { courses: course_id }],
    });

    if (exists) {
      return res.json({
        purchased: true,
        message: "Course already purchased",
      });
    }

    return res.json({
      purchased: false,
      message: "Course not purchased",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, error: err.message });
  }
};

export const cartPurchase = async (req, res) => {
  try {
    const { userid } = req.body;

    const cart = await Cart.findOne({ user: userid });

    if (!cart || cart.courses.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty",
      });
    }

    const courseIds = cart.courses.map((item) => item.course);

    // Add purchased courses
    await User.findByIdAndUpdate(userid, {
      $addToSet: {
        ownCourses: { $each: courseIds },
      },
    });

    // Purchase history
    const purchaseCourses = courseIds.map((course_id) => ({
      course_id,
      purchasedAt: new Date(),
    }));

    await PurchaseHistory.findOneAndUpdate(
      { user_id: userid },
      {
        $push: {
          courses: {
            $each: purchaseCourses,
          },
        },
      },
      {
        upsert: true,
        new: true,
      },
    );

    // Course enrollments
    for (const course_id of courseIds) {
      await CourseEnrollment.findOneAndUpdate(
        { course_id },
        {
          $addToSet: {
            users_id: userid,
          },
        },
        {
          upsert: true,
          new: true,
        },
      );
    }

    // Queue email BEFORE deleting cart
    await emailQueue.add(
      "coursecart-purchase-email",
      {
        userId: userid,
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

    // Remove cart
    await Cart.findOneAndDelete({
      user: userid,
    });

    return res.status(200).json({
      success: true,
      message: "All courses purchased successfully",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
