import Purchase from "../Models/purchase.js";
import User from "../Models/user.js";
import Course from "../Models/course.js";
import History from "../Models/History.js";

export const buycourse = async (req, res) => {
  try {
    const { course_id, userid } = req.body;

    const purchase = await Purchase.findOneAndUpdate(
      { course_id },
      {
        $addToSet: { users_id: userid },
      },
      {
        upsert: true,
        new: true,
      },
    );

    await User.findByIdAndUpdate(
      userid,
      {
        $addToSet: { ownCourses: course_id },
      },
      { new: true },
    );

    await History.findOneAndUpdate(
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

    if (purchase) {
      return res.status(200).json({
        success: true,
        message: "Course purchased successfully",
      });
    }

    return res.status(500).json({ success: false, message: error.message });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

