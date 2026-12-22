import {
  retriveProgress,
  userProgress,
} from "../services/courseProgress.service.js";

export const completeVideo = async (req, res) => {
  try {
    const { courseId, videoId } = req.body;
    const userId = req.user.id;
    const result = await userProgress(courseId, videoId, userId);
    return res.status(result.statusCode).json(result.progress);
  } catch (error) {
    console.error("server side course progress error", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

export const getProgress = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;
    const result = await retriveProgress(courseId, userId);

    console.log(result);

    if (!result.success) {
      return res.status(200).json({
        percentage: result.percentage,
        completeVideos: result.completedVideos,
      });
    }

    return res
      .status(200)
      .json({
        percentage: result.percentage,
        completedVideos: result.completedVideos,
      });
  } catch (error) {
    console.error("server side retrive  course progress error", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};
