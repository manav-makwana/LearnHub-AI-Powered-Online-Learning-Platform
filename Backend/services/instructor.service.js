import Course from "../Models/course.js";
import User from "../Models/user.js";
import CoursePurchase from "../Models/coursePurchase.js";
import { deleteS3Object } from "../util/deleteS3Object.js";
import { deleteFolder } from "../util/deleteFolder.js";
import CourseEnrollment from "../Models/CourseEnrollment.js";

export const createCourse = async (course, userId) => {
  // Create course.
  const newCourse = await Course.create({
    _id: course?._id,
    title: course?.title,
    description: course?.description,

    created_by: course?.created_by,

    Oprice: course?.Oprice,
    Dprice: course?.Dprice,
    image: course?.image,
    category: course?.category,
    subCategory: course?.subCategory,
    mainContent: course?.mainContent,
    language: course?.language,
    previewVideo: course?.previewVideo,

    owner: userId,

    courseVideos: course.courseVideos.map((section) => ({
      sectionTitle: section.sectionTitle,
      sectionOrder: section.sectionOrder,

      videos: (section.videos || []).map((video) => ({
        title: video.title,
        lectureUrl: video.lectureUrl,
        duration: video.duration || 0,
        order: video.order,
      })),
    })),
  });

  // Update instructor's course list.
  await User.findByIdAndUpdate(userId, {
    $addToSet: {
      courses: newCourse._id,
    },
  });

  // Create course enrollment.
  await CourseEnrollment.updateOne(
    {
      user_id: userId,
      course_id: newCourse._id,
    },
    {
      $setOnInsert: {
        user_id: userId,
        course_id: newCourse._id,
      },
    },
    {
      upsert: true,
    },
  );

  // Start AI embedding independently.
  let embeddingStatus = "pending";

  try {
    const response = await fetch(
      `http://127.0.0.1:8000/course/${newCourse._id}/index`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(10000),
      },
    );

    const data = await response.json();

    if (response.ok && data.success) {
      embeddingStatus = "started";
    } else {
      console.error("Course embedding request failed:", data);
      embeddingStatus = "failed";
    }
  } catch (error) {
    console.error("Embedding service unavailable:", error.message);

    // Course creation remains successful.
    embeddingStatus = "failed";
  }

  return {
    success: true,
    message: "Course created successfully.",
    course: newCourse,
    embeddingStatus,
    statusCode: 201,
  };
};

export const deleteCourse = async (id, userid) => {
  const course = await Course.findById(id);

  if (!course) {
    return {
      success: false,
      message: "Course not found",
      statusCode: 404,
    };
  }

  const user = await User.findById(userid);

  if (!user) {
    return {
      success: false,
      message: "User not found",
      statusCode: 404,
    };
  }

  // Delete all files from S3
  await deleteFolder(`courses/${course._id}/`);

  // Remove course from user's course list
  user.courses = user.courses.filter((courseId) => courseId.toString() !== id);

  await user.save();

  // Delete course document
  await Course.findByIdAndDelete(id);

  return {
    success: true,
    message: "Course deleted successfully",
    statusCode: 200,
  };
};

export const getEditCourseDetail = async (id) => {
  const fetchcourse = await Course.findById(id);
  if (!fetchcourse) {
    return {
      success: false,
      message: "cousrse not found",
      statusCode: 404,
    };
  }

  return {
    success: true,
    message: "cousrse  found",
    statusCode: 200,
    fetchcourse,
  };
};

export const editCourse = async (id, updatedCourse) => {
  const oldCourse = await Course.findById(id);

  if (!oldCourse) {
    return {
      success: false,
      message: "Course not found",
      statusCode: 404,
    };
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

  return {
    success: true,
    message: "Course updated successfully",
    course: oldCourse,
    statusCode: 200,
  };
};

export const getInstructorDetails = async (id) => {
  const fetchuser = await User.findById(id).populate("courses");

  if (!fetchuser) {
    return {
      success: false,
      statusCode: 404,
      message: "Instructor not found",
    };
  }

  return {
    success: true,
    statusCode: 200,
    message: "Instructor found",
    fetchuser,
  };
};

export const getRevenueDetails = async (courseList) => {
  if (!Array.isArray(courseList) || courseList.length === 0) {
    return {
      success: false,
      message: "Course list not found",
      statusCode: 400,
    };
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

  return {
    success: true,
    data: purchasecourseinfo,
    statusCode: 200,
    message: "successfully",
  };
};
