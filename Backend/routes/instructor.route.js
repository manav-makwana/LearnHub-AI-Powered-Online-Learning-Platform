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
  courseAllDetail
} from "../controllers/instructor.controller.js";

// add new course route
router.post(
  "/addcourse",
  (req, res, next) => {
    console.log("REQUEST HIT");
    next();
  },
  verifytoken,
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "previewVideo", maxCount: 1 },
    { name: "videos", maxCount: 10 },
  ]),
  (req, res, next) => {
    console.log("REQUEST go to ");
    next();
  },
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
  (req, res, next) => {
    console.log("REQUEST HIT");
    next();
  },
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "previewVideo", maxCount: 1 },
    { name: "videos", maxCount: 10 },
  ]),
  (req, res, next) => {
    console.log("REQUEST go to ");
    next();
  },
  WrapAsync(editcourse),
);

// get user route
router.get("/user/:id", verifytoken, WrapAsync(instructorinfo));

router.post("/courseinfo", verifytoken, WrapAsync(courseAllDetail));

export default router;
