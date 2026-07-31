import express from "express";
import { generateUploadUrl } from "../controllers/s3.controller.js";

const router = express.Router();

router.post("/presigned-url", generateUploadUrl);

export default router;