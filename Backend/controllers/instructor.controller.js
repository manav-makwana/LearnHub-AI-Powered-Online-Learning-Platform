import Course from "../Models/course.js";
import User from "../Models/user.js";
import CourseEnrollment from "../Models/CourseEnrollment.js";
import { deleteS3Object } from "../util/deleteS3Object.js";
import { deleteFolder } from "../util/deleteFolder.js";

export const addcourse = async (req, res) => {
  try {
    const {
      _id,
      title,
      description,
      created_by,
      Oprice,
      Dprice,
      image,
      category,
      subCategory,
      mainContent,
      language,
      previewVideo,
      courseVideos,
    } = req.body;

    const newCourse = await Course.create({
      _id,
      title,
      description,
      created_by,
      Oprice,
      Dprice,
      image,
      category,
      subCategory,
      mainContent,
      language,
      previewVideo,
      owner: req.user.id,
      courseVideos: courseVideos.map((section) => ({
        sectionTitle: section.sectionTitle,
        sectionOrder: section.sectionOrder,
        videos: section.videos.map((video) => ({
          title: video.title,
          lectureUrl: video.lectureUrl,
          duration: video.duration || 0,
          order: video.order,
        })),
      })),
    });

    await User.findByIdAndUpdate(req.user.id, {
      $push: {
        courses: newCourse._id,
      },
    });

    res.status(201).json({
      success: true,
      message: "Course created successfully",
      course: newCourse,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Error creating course",
      error: error.message,
    });
  }
};

export const deletecourse = async (req, res) => {
  try {
    const { id, userid } = req.params;

    const course = await Course.findById(id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const user = await User.findById(userid);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Delete all files from S3
    await deleteFolder(`courses/${course._id}/`);

    // Remove course from user's course list
    user.courses = user.courses.filter(
      (courseId) => courseId.toString() !== id,
    );

    await user.save();

    // Delete reviews if required
    // await Review.deleteMany({ _id: { $in: course.reviews } });

    // Delete course document
    await Course.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Course deleted successfully",
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Error deleting course",
      error: error.message,
    });
  }
};
export const editcourseinfo = async (req, res) => {
  try {
    const { id } = req.params;
    const fetchcourse = await Course.findById(id);
    res.send(fetchcourse);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Error in DB",
      error: error.message,
    });
  }
};

export const editcourse = async (req, res) => {
  try {
    const { id } = req.params;

    const updatedCourse = req.body;

    const oldCourse = await Course.findById(id);

    if (!oldCourse) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    if (oldCourse.image && oldCourse.image !== updatedCourse.image) {
      await deleteS3Object(oldCourse.image);
    }

    if (
      oldCourse.previewVideo &&
      oldCourse.previewVideo !== updatedCourse.previewVideo
    ) {
      await deleteS3Object(oldCourse.previewVideo);
    }

    const incomingVideoIds = new Set();

    for (const newSection of updatedCourse.courseVideos) {
      const oldSection = oldCourse.courseVideos.id(newSection._id);

      if (!oldSection) continue;

      for (const newVideo of newSection.videos) {
        if (newVideo._id) incomingVideoIds.add(newVideo._id.toString());

        const oldVideo = oldSection.videos.id(newVideo._id);

        if (!oldVideo) continue;

        if (oldVideo.lectureUrl !== newVideo.lectureUrl) {
          await deleteS3Object(oldVideo.lectureUrl);
        }
      }
    }

    for (const oldSection of oldCourse.courseVideos) {
      for (const oldVideo of oldSection.videos) {
        if (!incomingVideoIds.has(oldVideo._id.toString())) {
          await deleteS3Object(oldVideo.lectureUrl);
        }
      }
    }

    oldCourse.title = updatedCourse.title;
    oldCourse.description = updatedCourse.description;
    oldCourse.created_by = updatedCourse.created_by;
    oldCourse.Oprice = updatedCourse.Oprice;
    oldCourse.Dprice = updatedCourse.Dprice;
    oldCourse.category = updatedCourse.category;
    oldCourse.subCategory = updatedCourse.subCategory;
    oldCourse.mainContent = updatedCourse.mainContent;
    oldCourse.language = updatedCourse.language;
    oldCourse.image = updatedCourse.image;
    oldCourse.previewVideo = updatedCourse.previewVideo;
    oldCourse.courseVideos = updatedCourse.courseVideos;

    await oldCourse.save();

    res.json({
      success: true,
      message: "Course updated successfully",
      course: oldCourse,
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const instructorinfo = async (req, res) => {
  try {
    const { id } = req.params;

    const fetchuser = await User.findById(id)
      .populate("courses")
      .populate("wishlist");

    res.json(fetchuser);
  } catch (error) {
    res.status(500).json({
      message: "Error in DB",
      error: error.message,
    });
  }
};

export const courseAllDetail = async (req, res) => {
  try {
    const courseList = req.body;

    if (!Array.isArray(courseList) || courseList.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Course list not found",
      });
    }

    // Get all courses
    const courses = await Course.find({
      _id: { $in: courseList },
    });

    // Get enrollments with populated course details
    const enrollments = await CourseEnrollment.find({
      course_id: { $in: courseList },
    }).populate("course_id");

    // Map enrollments by course id
    const enrollmentMap = new Map(
      enrollments.map((item) => [item.course_id._id.toString(), item]),
    );

    const purchasecourseinfo = courses.map((course) => {
      const enrollment = enrollmentMap.get(course._id.toString());

      if (enrollment) {
        return enrollment;
      }

      return {
        course_id: course,
        users_id: [],
      };
    });

    return res.status(200).json({
      success: true,
      data: purchasecourseinfo,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
