import CourseProgress from "../Models/Progress.js";
import Course from "../Models/course.js";

export const userProgress = async (courseId, videoId, userId) => {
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

  return {
    success: true,
    progress: progress,
    messsage: "successfully",
    statusCode: 200,
  };
};

export const retriveProgress = async (userId, courseId) => {
  const progress = await CourseProgress.findOne({
    userId,
    courseId,
  });

  if (!progress) {
    return {
      success: false,
      percentage: 0,
      completedVideos: [],
    };
  }

  return {
    success: true,
    progress,
    messsage: "successfully",
  };
};
