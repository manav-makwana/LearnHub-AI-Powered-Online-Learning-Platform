import {
  generateUploadUrl as generateUploadUrlService,
  initiateMultipartUpload as initiateMultipartUploadService,
  generateMultipartPartUrls as generateMultipartPartUrlsService,
  completeMultipartUpload as completeMultipartUploadService,
  abortMultipartUpload as abortMultipartUploadService,
} from "../services/s3.service.js";

// Normal upload URL.
export const generateUploadUrl = async (req, res) => {
  try {
    const result = await generateUploadUrlService(req.body);

    return res.status(result.statusCode).json(result);
  } catch (error) {
    console.error("Generate Upload URL Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// Start multipart upload.
export const initiateMultipartUpload = async (req, res) => {
  try {
    const result = await initiateMultipartUploadService(req.body);

    return res.status(200).json(result);
  } catch (error) {
    console.error("Initiate Multipart Upload Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Generate URLs for parts.
export const generateMultipartPartUrls = async (req, res) => {
  try {
    const result = await generateMultipartPartUrlsService(req.body);

    return res.status(200).json(result);
  } catch (error) {
    console.error("Generate Part URLs Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Complete multipart upload.
export const completeMultipartUpload = async (req, res) => {
  try {
    const result = await completeMultipartUploadService(req.body);

    return res.status(200).json(result);
  } catch (error) {
    console.error("Complete Multipart Upload Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Abort multipart upload.
export const abortMultipartUpload = async (req, res) => {
  try {
    const result = await abortMultipartUploadService(req.body);

    return res.status(200).json(result);
  } catch (error) {
    console.error("Abort Multipart Upload Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
