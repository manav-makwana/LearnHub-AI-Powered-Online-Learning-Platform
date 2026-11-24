import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3 } from "../config/awsS3.js";

export const generateUploadUrl = async ({ fileName, fileType, folder }) => {
  if (!fileName || !fileType || !folder) {
    return {
      success: false,
      statusCode: 400,
      message: "File name, file type and folder are required.",
    };
  }

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "video/mp4",
    "application/pdf",
  ];

  if (!allowedTypes.includes(fileType)) {
    return {
      success: false,
      statusCode: 400,
      message: "File type not allowed.",
    };
  }

  const key = `${folder}/${Date.now()}-${fileName}`;

  const command = new PutObjectCommand({
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: key,
    ContentType: fileType,
  });

  const uploadUrl = await getSignedUrl(s3, command, {
    expiresIn: 300,
  });

  return {
    success: true,
    statusCode: 200,
    message: "Upload URL generated successfully.",
    uploadUrl,
    key,
  };
};
