import Course from "../Models/course.js";
import User from "../Models/user.js";
import CoursePurchase from "../Models/coursePurchase.js";
import { deleteS3Object } from "../util/deleteS3Object.js";
import { deleteFolder } from "../util/deleteFolder.js";
import CourseEnrollment from "../Models/CourseEnrollment.js";

export const addcourse = async (req, res) => {
  console.log(req.body);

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
      owner: req.user._id,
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

    await CourseEnrollment.create({
      user_id: req.user._id,
      course_id: newCourse._id,
    });

    await res.status(201).json({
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

    const fetchuser = await User.findById(id).populate("courses");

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

    // 1. Fetch instructor courses
    const courses = await Course.find({
      _id: { $in: courseList },
    });

    // 2. Fetch purchases and populate only successful payments
    const purchases = await CoursePurchase.find({
      course_id: { $in: courses.map((course) => course._id) },
    })
      .populate({
        path: "payment_id",
        match: { status: "paid" },
      })
      .select("course_id user_id payment_id");

    // 3. Group buyers and their paid prices by course
    const buyersMap = new Map();

    purchases.forEach((purchase) => {
      // Skip purchases without a successful payment
      if (!purchase.payment_id) return;

      const courseId = purchase.course_id.toString();

      if (!buyersMap.has(courseId)) {
        buyersMap.set(courseId, {
          users_id: [],
          totalProfit: 0,
        });
      }

      // Find this course inside the Payment.courses array
      const paymentCourse = purchase.payment_id.courses.find(
        (item) => item.course_id.toString() === courseId,
      );

      if (!paymentCourse) return;

      const courseData = buyersMap.get(courseId);

      courseData.users_id.push(purchase.user_id);

      // Add actual amount paid for this course
      courseData.totalProfit += paymentCourse.price;
    });

    // 4. Prepare final course information
    const purchasecourseinfo = courses.map((course) => {
      const buyerData = buyersMap.get(course._id.toString());

      return {
        course_id: course,
        users_id: buyerData?.users_id || [],
        totalProfit: buyerData?.totalProfit || 0,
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
