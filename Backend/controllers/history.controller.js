import History from "../Models/History.js";

export const getPurchaseHistory = async (req, res) => {
  try {
    const { userId } = req.params;

    const history = await History.findOne({ user_id: userId })
      .populate("courses.course_id");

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