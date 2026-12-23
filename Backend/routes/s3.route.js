import express from "express";

import {
  generateUploadUrl,
  initiateMultipartUpload,
  generateMultipartPartUrls,
  completeMultipartUpload,
  abortMultipartUpload,
} from "../controllers/s3.controller.js";
import verifytoken from "../Middleware/verifyAccessToken.js";

const router = express.Router();

// Normal upload.
router.post("/presigned-url", verifytoken, generateUploadUrl);

// Multipart upload.
router.post("/multipart/initiate", verifytoken, initiateMultipartUpload);
router.post("/multipart/part-urls", verifytoken, generateMultipartPartUrls);
router.post("/multipart/complete", verifytoken, completeMultipartUpload);
router.post("/multipart/abort", verifytoken, abortMultipartUpload);

export default router;
