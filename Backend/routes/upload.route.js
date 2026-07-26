import express from "express";
const router = express.Router();
import WrapAsync from "../util/WrapAsync.js";
import verifytoken from "../Middleware/verifyAccessToken.js";
import { uploadProfileImage } from "../controllers/upload.controller.js";
import { upload } from "../config/cloudconfig.js";

router.post(
  "/image",
  verifytoken,
  upload.single("image"),
  WrapAsync(uploadProfileImage),
);

export default router;
