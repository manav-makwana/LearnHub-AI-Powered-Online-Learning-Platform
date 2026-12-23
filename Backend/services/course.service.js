import Course from "../Models/course.js";
import CourseEnrollment from "../Models/CourseEnrollment.js";
import Review from "../Models/review.js";

export const getAllCourse = async ({
  search,
  category,
  subcategory,
  sort,
  page,
  limit,
}) => {
  let filter = {};

  if (category) filter.category = { $regex: category, $options: "i" };
  if (subcategory) filter.subCategory = { $regex: subcategory, $options: "i" };
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { created_by: { $regex: search, $options: "i" } },
      { category: { $regex: search, $options: "i" } },
      { subCategory: { $regex: search, $options: "i" } },
      { mainContent: { $regex: search, $options: "i" } },
      { language: { $regex: search, $options: "i" } },
    ];
  }

  const sortOption =
    sort === "price_asc"
      ? { Dprice: 1 }
      : sort === "price_desc"
        ? { Dprice: -1 }
        : { createdAt: -1 };

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const courses = await Course.find(filter)
    .select("title image description Oprice Dprice created_by mainContent")
    .sort(sortOption)
    .skip(skip)
    .limit(parseInt(limit))
    .lean();
  const total = await Course.countDocuments(filter);

  return {
    success: true,
    courses,
    total,
    message: "successfully",
    statusCode: 200,
  };
};

export const getOneCourse = async (id) => {
  const fetchcourse = await Course.findById(id).populate({
    path: "reviews",
    populate: { path: "author" },
  });

  if (!fetchcourse) {
    return {
      success: false,
      statusCode: 404,
      message: "course not found",
    };
  }

  return {
    success: true,
    statusCode: 200,
    message: "course  found",
    fetchcourse,
  };
};

export const getPage = async ({ limit, page, skip }) => {
  const fetchdata = await Course.find({})
    .select("title image description Oprice Dprice created_by mainContent")
    .skip(skip)
    .limit(parseInt(limit))
    .lean();

  if (!fetchdata) {
    return {
      success: false,
      message: "course not found",
      statusCode: 404,
    };
  }
  const total = await Course.countDocuments();

  return {
    success: true,
    message: "course not found",
    statusCode: 200,
    fetchdata,
    total,
  };
};

export const getCourse = async (id) => {
  const fetchcourse = await Course.findById(id);

  if (!fetchcourse) {
    return {
      success: false,
      statusCode: 404,
      message: "course not found",
    };
  }

  return {
    success: true,
    statusCode: 200,
    message: "course  found",
    fetchcourse,
  };
};

export const recommendedCourses = async (courseId, userId) => {
  const currentCourse = await Course.findById(courseId);

  if (!currentCourse) {
    return {
      success: false,
      statusCode: 404,
      message: "Course not found",
    };
  }

  const enrolledCourses = await CourseEnrollment.find({
    user_id: userId,
  }).distinct("course_id");

  const relavent_courses = await Course.aggregate([
    {
      $match: {
        _id: {
          $nin: [currentCourse._id, ...enrolledCourses],
        },
        category: currentCourse.category,
      },
    },
    {
      $addFields: {
        score: {
          $add: [
            {
              $cond: [
                { $eq: ["$subCategory", currentCourse.subCategory] },
                10,
                0,
              ],
            },
            {
              $cond: [{ $eq: ["$language", currentCourse.language] }, 2, 0],
            },
          ],
        },
      },
    },
    {
      $sort: {
        score: -1,
      },
    },
    {
      $limit: 5,
    },
  ]);

  console.log(relavent_courses.length);

  return {
    success: true,
    statusCode: 200,
    message: "recommended courses",
    recommendedcourses: relavent_courses,
  };
};

export const popularcourses = async () => {
  const topcourses = await Review.aggregate([
    // 1. Group reviews by course
    {
      $group: {
        _id: "$course_id",
        totalReviews: { $sum: 1 },
        averageRating: { $avg: "$rating" },
      },
    },

    // 2. Only courses with more than 10 reviews
    {
      $match: {
        totalReviews: { $gte: 10 },
      },
    },

    // 3. Sort by average rating (descending)
    {
      $sort: {
        averageRating: -1,
        totalReviews: -1,
      },
    },

    // 4. Return top 16 courses
    {
      $limit: 16,
    },

    // 5. Populate course details
    {
      $lookup: {
        from: "courses",
        localField: "_id",
        foreignField: "_id",
        as: "course",
      },
    },

    // 6. Convert course array into object
    {
      $unwind: "$course",
    },
  ]);

  return {
    success: true,
    statusCode: 200,
    message: "top courses of platform",
    popularcourses: topcourses,
  };
};
