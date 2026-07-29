import express from "express";
const router = express.Router();
import WrapAsync from "../util/WrapAsync.js";
import verifytoken from "../Middleware/verifyAccessToken.js";
import { upload } from "../config/cloudconfig.js";
import {
  addcourse,
  deletecourse,
  editcourse,
  editcourseinfo,
  instructorinfo,
  courseAllDetail,
} from "../controllers/instructor.controller.js";
import validateSchema from "../Middleware/validateSchema.js";
import { attachVideoFiles } from "../Middleware/attachVideoFiles.js";
import { parseSections } from "../Middleware/parseSections.js";
import { createCourseSchema } from "../../shared/validation/AddCourseSchema/courseSchemaBackend.js";
import { editCourseSchema } from "../../shared/validation/EditCourseSchema/EditCourseSchemaBackend.js";

// add new course route
router.post(
  "/addcourse",
  verifytoken,
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "previewVideo", maxCount: 1 },
    { name: "videos", maxCount: 10 },
  ]),
  parseSections,
  attachVideoFiles,
  validateSchema(createCourseSchema),
  WrapAsync(addcourse),
);

// delete course route
router.delete(
  "/deletecourse/:id/:userid",
  verifytoken,
  WrapAsync(deletecourse),
);

// edit course route
router.get("/editcourse/:id", verifytoken, WrapAsync(editcourseinfo));

router.post(
  "/editcourse/:id",
  verifytoken,
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "previewVideo", maxCount: 1 },
    { name: "videos", maxCount: 10 },
  ]),
  validateSchema(editCourseSchema),
  WrapAsync(editcourse),
);

// get user route
router.get("/user/:id", verifytoken, WrapAsync(instructorinfo));

router.post("/courseinfo", verifytoken, WrapAsync(courseAllDetail));

export default router;
