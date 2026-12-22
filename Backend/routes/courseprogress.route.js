import express from "express";
const router = express.Router();
import WrapAsync from "../util/WrapAsync.js";
import verifytoken from "../Middleware/verifyAccessToken.js";
import { completeVideo, getProgress } from "../controllers/courseprogress.controller.js";

router.post("/complete-video", verifytoken, WrapAsync(completeVideo));

router.get("/:courseId", verifytoken, WrapAsync(getProgress));

export default router;
 