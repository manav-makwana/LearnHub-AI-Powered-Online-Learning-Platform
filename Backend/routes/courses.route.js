import express from "express";
const router = express.Router();
import WrapAsync from "../util/WrapAsync.js";
import {
  allcourse,
  showcourse,
  getpages,
  getcourse,
  getRecommendedCourses,
  getpopularcourses,
} from "../controllers/courses.controller.js";
import verifytoken from "../Middleware/verifyAccessToken.js";

// all course route
router.get("/", WrapAsync(allcourse));

// course show route
router.get("/show/:id", WrapAsync(showcourse));

// pagination
router.get("/getpages", WrapAsync(getpages));

// only one course
router.get("/getcourse/:id", verifytoken, WrapAsync(getcourse));

// populer courses of all time platform
router.get("/popularcourses", verifytoken, WrapAsync(getpopularcourses));

// paricular course recommended courses
router.get(
  "/:courseId/recommendations",
  verifytoken,
  WrapAsync(getRecommendedCourses),
);

export default router;
