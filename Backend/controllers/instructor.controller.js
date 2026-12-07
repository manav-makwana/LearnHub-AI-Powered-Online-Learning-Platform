import {
  createCourse,
  deleteCourse,
  editCourse,
  getEditCourseDetail,
  getInstructorDetails,
  getRevenueDetails,
} from "../services/instructor.service.js";

export const addcourse = async (req, res) => {
  try {
    const course = req.body;
    const userId = req.user._id;

    const result = await createCourse(course, userId);

    console.log(result);

    return res.status(result.statusCode || 201).json({
      success: result.success,
      message: result.message,
      course: result.course,
      embeddingStatus: result.embeddingStatus,
    });
  } catch (error) {
    console.error("Server side create course error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Error creating course.",
    });
  }
};

export const deletecourse = async (req, res) => {
  try {
    const { id, userid } = req.params;

    const result = await deleteCourse(id, userid);

    if (!result.success) {
      return res.status(result.statusCode).json({
        success: result.success,
        message: result.message,
      });
    }

    return res.status(result.statusCode).json({
      success: result.success,
      message: result.message,
    });
  } catch (error) {
    console.error("server side delete course error", error);

    res.status(500).json({
      success: false,
      message: "Error deleting course",
      error: error.message,
    });
  }
};

export const editcourseinfo = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await getEditCourseDetail(id);

    if (!result.success) {
      return res.status(result.statusCode).json({
        success: result.success,
        message: result.message,
      });
    }
    return res.status(result.statusCode).json(result.fetchcourse);
    res.send(fetchcourse);
  } catch (error) {
    console.error("server side get editcourse info  error", error);

    res.status(500).json({
      success: false,
      message: "Error in getedit course info",
      error: error.message,
    });
  }
};

export const editcourse = async (req, res) => {
  try {
    const { id } = req.params;

    const updatedCourse = req.body;

    const result = await editCourse(id, updatedCourse);
    if (!result.success) {
      return res.status(result.statusCode).json({
        success: result.success,
        message: result.message,
      });
    }
    return res.status(result.statusCode).json({
      success: result.success,
      message: result.message,
      course: result.course,
    });
  } catch (err) {
    console.error("server side  editcourse   error", error);

    res.status(500).json({
      success: false,
      message: "Error in edit course info",
      error: error.message,
    });
  }
};

export const instructorinfo = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await getInstructorDetails(id);

    if (!result.success) {
      return res.status(result.statusCode).json({
        success: result.success,
        message: result.message,
      });
    }
    return res.status(result.statusCode).json(result.fetchuser);
  } catch (error) {
    console.error("server side get Instructor details error", error);

    res.status(500).json({
      success: false,
      message: "Error in get Instructor details",
      error: error.message,
    });
  }
};

export const courseAllDetail = async (req, res) => {
  try {
    const courseList = req.body;

    const result = await getRevenueDetails(courseList);

    if (!result.success) {
      return res.status(result.statusCode).json({
        success: result.success,
        message: result.success,
      });
    }

    return res.status(result.statusCode).json({
      success: result.success,
      data: result.data,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
