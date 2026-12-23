import {
  getAllCourse,
  getCourse,
  getOneCourse,
  getPage,
  recommendedCourses,
  popularcourses,
} from "../services/course.service.js";

export const allcourse = async (req, res) => {
  try {
    const {
      search,
      category,
      subcategory,
      sort,
      page = 1,
      limit = 15,
    } = req.query;

    const result = await getAllCourse({
      search,
      category,
      subcategory,
      sort,
      page,
      limit,
    });

    return res
      .status(result.statusCode)
      .json({ courses: result.courses, total: result.total });
  } catch (error) {
    console.error("server side fetch all course error", error);

    return res.status(500).json({ message: error.message });
  }
};

export const showcourse = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await getOneCourse(id);

    if (!result.success) {
      return res.status(result.statusCode).json({
        success: result.success,
        message: result.message,
      });
    }

    return res.status(result.statusCode).json(result.fetchcourse);
  } catch (error) {
    console.error("server side fetch one course error", error);

    return res.status(500).json({ message: error.message });
  }
};

export const getpages = async (req, res) => {
  try {
    const { limit = 12, page = 1 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const result = await getPage({ limit, page, skip });

    if (!result.success) {
      res.status(result.statusCode).json({
        message: result.message,
        success: result.success,
      });
    }

    res.status(result.statusCode).json({
      fetchdata: result.fetchdata,
      total: result.total,
    });
  } catch (error) {
    console.error("server side fetch page error", error);

    return res.status(500).json({ message: error.message });
  }
};

export const getcourse = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await getCourse(id);

    if (!result.success) {
      return res.status(result.statusCode).json({
        success: result.success,
        message: result.message,
      });
    }

    return res.status(result.statusCode).json(result.fetchcourse);
  } catch (error) {
    console.error("server side  get course error", error);

    return res.status(500).json({ message: error.message });
  }
};

export const getRecommendedCourses = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user._id;

    const result = await recommendedCourses(courseId, userId);

    console.log(result);

    if (!result.success) {
      return res.status(result.statusCode).json({
        success: result.success,
        message: result.message,
      });
    }

    return res.status(result.statusCode).json(result.recommendedcourses);
  } catch (error) {
    console.error("server side course recommended error", error);

    return res.status(500).json({ message: error.message });
  }
};

export const getpopularcourses = async (req, res) => {
  try {
    const result = await popularcourses();
    return res.status(result.statusCode).json(result.popularcourses);
  } catch (error) {
    console.error("server side course recommended error", error);

    return res.status(500).json({ message: error.message });
  }
};
