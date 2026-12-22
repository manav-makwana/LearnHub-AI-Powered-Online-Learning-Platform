import express from "express";
const router = express.Router();
import WrapAsync from "../util/WrapAsync.js";
import verifytoken from "../Middleware/verifyAccessToken.js";
import {
  addcourse,
  deletecourse,
  editcourse,
  editcourseinfo,
  instructorinfo,
  courseAllDetail,
} from "../controllers/instructor.controller.js";
import validateSchema from "../Middleware/validateSchema.js";
import { createCourseSchema } from "../../shared/validation/AddCourseSchema/courseSchemaBackend.js";
import { editCourseSchema } from "../../shared/validation/EditCourseSchema/EditCourseSchemaBackend.js";
import { restrictTo } from "../Middleware/restrictTo.js";

// add new course route
router.post(
  "/addcourse",
  verifytoken,
  restrictTo(["Instructor","Admin"]),
  validateSchema(createCourseSchema),
  WrapAsync(addcourse),
);

// delete course route
router.delete(
  "/deletecourse/:id/:userid",
  verifytoken,
  restrictTo(["Instructor", "Admin"]),
  WrapAsync(deletecourse),
);

// edit course route
router.get(
  "/editcourse/:id",
  verifytoken,
  restrictTo(["Instructor", "Admin"]),
  WrapAsync(editcourseinfo),
);

router.put(
  "/editcourse/:id",
  verifytoken,
  restrictTo(["Instructor", "Admin"]),
  validateSchema(editCourseSchema),
  WrapAsync(editcourse),
);

// get user route
router.get(
  "/user/:id",
  verifytoken,
  restrictTo(["Instructor", "Admin"]),
  WrapAsync(instructorinfo),
);

router.post(
  "/courseinfo",
  verifytoken,
  restrictTo(["Instructor", "Admin"]),
  WrapAsync(courseAllDetail),
);

export default router;
