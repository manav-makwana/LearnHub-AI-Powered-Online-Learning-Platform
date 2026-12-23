import {
  PutObjectCommand,
  CreateMultipartUploadCommand,
  UploadPartCommand,
  CompleteMultipartUploadCommand,
  AbortMultipartUploadCommand,
} from "@aws-sdk/client-s3";

import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3 } from "../config/awsS3.js";

const BUCKET = process.env.AWS_BUCKET_NAME;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "application/pdf",
];

// Your Add Course form uses these folder patterns:
// courses/{courseId}
// courses/{courseId}/lectures
const validateFolder = (folder) => {
  return /^courses\/[a-fA-F0-9]{24}(\/lectures)?$/.test(folder);
};

const sanitizeFileName = (fileName) => {
  return fileName.replace(/[/\\]/g, "_").replace(/[^a-zA-Z0-9._-]/g, "_");
};


const validateFile = ({ fileName, fileType, folder }) => {
  if (!fileName || !fileType || !folder) {
    throw new Error("File name, file type and folder are required.");
  }

  if (!ALLOWED_TYPES.includes(fileType)) {
    throw new Error("File type not allowed.");
  }

  if (!validateFolder(folder)) {
    throw new Error("Invalid upload folder.");
  }
};


// Normal pre-signed URL upload (thumbnail and small files).
export const generateUploadUrl = async ({ fileName, fileType, folder }) => {
  try {
    validateFile({ fileName, fileType, folder });

    const safeFileName = sanitizeFileName(fileName);
    const key = `${folder}/${Date.now()}-${safeFileName}`;

    const command = new PutObjectCommand({
      Bucket: BUCKET,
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
  } catch (error) {
    return {
      success: false,
      statusCode: 400,
      message: error.message,
    };
  }
};

// 1. Initiate multipart upload.
export const initiateMultipartUpload = async ({
  fileName,
  fileType,
  folder,
}) => {
  validateFile({ fileName, fileType, folder });

  const safeFileName = sanitizeFileName(fileName);
  const key = `${folder}/${Date.now()}-${safeFileName}`;

  const result = await s3.send(
    new CreateMultipartUploadCommand({
      Bucket: BUCKET,
      Key: key,
      ContentType: fileType,
    }),
  );

  return {
    success: true,
    key,
    uploadId: result.UploadId,
  };
};

// Validate that the key belongs to the expected course folder.
const validateMultipartKey = (key) => {
  if (
    typeof key !== "string" ||
    !/^courses\/[a-fA-F0-9]{24}(\/lectures)?\/[a-zA-Z0-9._-]+$/.test(key)
  ) {
    throw new Error("Invalid upload key.");
  }
};

// 2. Generate pre-signed URLs for individual parts.
export const generateMultipartPartUrls = async ({
  key,
  uploadId,
  partNumbers,
}) => {
  validateMultipartKey(key);

  if (
    !uploadId ||
    !Array.isArray(partNumbers) ||
    partNumbers.length === 0 ||
    partNumbers.length > 20
  ) {
    throw new Error("Invalid multipart upload details.");
  }

  const uniquePartNumbers = [...new Set(partNumbers)];

  if (
    uniquePartNumbers.length !== partNumbers.length ||
    partNumbers.some(
      (number) => !Number.isInteger(number) || number < 1 || number > 10000,
    )
  ) {
    throw new Error("Invalid part numbers.");
  }

  const urls = await Promise.all(
    partNumbers.map(async (partNumber) => {
      const command = new UploadPartCommand({
        Bucket: BUCKET,
        Key: key,
        UploadId: uploadId,
        PartNumber: partNumber,
      });

      const uploadUrl = await getSignedUrl(s3, command, {
        expiresIn: 3600,
      });

      return { partNumber, uploadUrl };
    }),
  );

  return { success: true, urls };
};

// 3. Complete multipart upload.
export const completeMultipartUpload = async ({ key, uploadId, parts }) => {
  validateMultipartKey(key);

  if (!uploadId || !Array.isArray(parts) || parts.length === 0) {
    throw new Error("Invalid multipart completion details.");
  }

  const sortedParts = [...parts].sort((a, b) => a.PartNumber - b.PartNumber);

  const validParts = sortedParts.every(
    (part, index) =>
      part.PartNumber === index + 1 &&
      typeof part.ETag === "string" &&
      part.ETag.length > 0,
  );

  if (!validParts || sortedParts.length > 10000) {
    throw new Error("Invalid uploaded parts.");
  }

  const result = await s3.send(
    new CompleteMultipartUploadCommand({
      Bucket: BUCKET,
      Key: key,
      UploadId: uploadId,
      MultipartUpload: {
        Parts: sortedParts,
      },
    }),
  );

  return {
    success: true,
    key,
    location: result.Location,
  };
};

// 4. Abort incomplete multipart upload.
export const abortMultipartUpload = async ({ key, uploadId }) => {
  validateMultipartKey(key);

  if (!uploadId) {
    throw new Error("Upload ID is required.");
  }

  await s3.send(
    new AbortMultipartUploadCommand({
      Bucket: BUCKET,
      Key: key,
      UploadId: uploadId,
    }),
  );

  return { success: true };
};
