import CourseProgress from "../Models/Progress.js";
import Course from "../Models/course.js";

export const completeVideo = async (req, res) => {
  try {
    const { courseId, videoId } = req.body;

    const userId = req.user.id;

    let progress = await CourseProgress.findOne({
      userId,
      courseId,
    });

    if (!progress) {
      progress = await CourseProgress.create({
        userId,
        courseId,
        completedVideos: [],
      });
    }

    if (!progress.completedVideos.includes(videoId)) {
      progress.completedVideos.push(videoId);
    }

    const course = await Course.findById(courseId);

    let totalVideos = 0;

    course.courseVideos.forEach((section) => {
      totalVideos += section.videos.length;
    });

    progress.percentage = (progress.completedVideos.length / totalVideos) * 100;

    await progress.save();

    res.status(200).json(progress);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getProgress = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    const progress = await CourseProgress.findOne({
      userId,
      courseId,
    });

    if (!progress) {
      return res.status(200).json({
        percentage: 0,
        completedVideos: [],
      });
    }

    res.status(200).json(progress);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
