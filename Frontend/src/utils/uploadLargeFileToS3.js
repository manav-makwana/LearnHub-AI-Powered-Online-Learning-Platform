import axios from "axios";
import api from "../api/api.js";

const CHUNK_SIZE = 8 * 1024 * 1024; // 8 MB
const CONCURRENCY = 4;
const MAX_RETRIES = 3;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const uploadPartWithRetry = async (
  uploadUrl,
  chunk,
  partNumber,
  onPartProgress,
) => {
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await axios.put(uploadUrl, chunk, {
        onUploadProgress: (event) => {
          onPartProgress(partNumber, event.loaded);
        },
      });

      const etag = response.headers.etag;

      if (!etag) {
        throw new Error("ETag is missing. Check your S3 CORS configuration.");
      }

      return {
        PartNumber: partNumber,
        ETag: etag,
      };
    } catch (error) {
      if (attempt === MAX_RETRIES) {
        throw error;
      }

      await wait(1000 * 2 ** (attempt - 1));
    }
  }
};

export const uploadLargeFileToS3 = async (file, folder, onProgress) => {
  if (!file) return null;

  let key;
  let uploadId;
  let completed = false;

  const uploadedBytes = new Map();

  try {
    // 1. Initiate multipart upload.
    const { data: initData } = await api.post("/s3/multipart/initiate", {
      fileName: file.name,
      fileType: file.type,
      folder,
    });

    key = initData.key;
    uploadId = initData.uploadId;

    if (!key || !uploadId) {
      throw new Error("Multipart upload initialization failed.");
    }

    const totalParts = Math.ceil(file.size / CHUNK_SIZE);
    const uploadedParts = [];

    // 2. Upload parts in batches.
    for (let start = 1; start <= totalParts; start += CONCURRENCY) {
      const end = Math.min(start + CONCURRENCY - 1, totalParts);

      const partNumbers = Array.from(
        { length: end - start + 1 },
        (_, index) => start + index,
      );

      // Generate URLs for this batch.
      const { data: urlData } = await api.post("/s3/multipart/part-urls", {
        key,
        uploadId,
        partNumbers,
      });

      const batchResults = await Promise.all(
        urlData.urls.map(async ({ partNumber, uploadUrl }) => {
          const startByte = (partNumber - 1) * CHUNK_SIZE;
          const endByte = Math.min(startByte + CHUNK_SIZE, file.size);

          const chunk = file.slice(startByte, endByte);

          const part = await uploadPartWithRetry(
            uploadUrl,
            chunk,
            partNumber,
            (number, loaded) => {
              uploadedBytes.set(number, loaded);

              const totalUploaded = Array.from(uploadedBytes.values()).reduce(
                (sum, value) => sum + value,
                0,
              );

              onProgress?.(
                Math.min(100, Math.round((totalUploaded / file.size) * 100)),
              );
            },
          );

          uploadedBytes.set(partNumber, chunk.size);

          return part;
        }),
      );

      uploadedParts.push(...batchResults);
    }

    // 3. Complete multipart upload.
    const { data: result } = await api.post("/s3/multipart/complete", {
      key,
      uploadId,
      parts: uploadedParts,
    });

    completed = true;
    onProgress?.(100);

    return result.key;
  } catch (error) {
    // 4. Abort if upload fails.
    if (key && uploadId && !completed) {
      try {
        await api.post("/s3/multipart/abort", {
          key,
          uploadId,
        });
      } catch (abortError) {
        console.error("Multipart abort failed:", abortError);
      }
    }

    throw error;
  }
};
