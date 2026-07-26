import express from "express";
const router = express.Router();
import WrapAsync from "../util/WrapAsync.js";
import {
  allcourse,
  showcourse,
  getpages,
  getcourse,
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

export default router;
