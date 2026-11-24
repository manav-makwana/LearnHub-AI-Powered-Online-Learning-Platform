import { generateUploadUrl as generateUploadUrlService } from "../services/s3.service.js";

export const generateUploadUrl = async (req, res) => {
  try {
    const { fileName, fileType, folder } = req.body;

    const result = await generateUploadUrlService({
      fileName,
      fileType,
      folder,
    });

    if (!result.success) {
      return res.status(result.statusCode).json({
        success: false,
        message: result.message,
      });
    }

    return res.status(result.statusCode).json({
      success: true,
      message: result.message,
      uploadUrl: result.uploadUrl,
      key: result.key,
    });
  } catch (error) {
    console.error("Generate Upload URL Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
