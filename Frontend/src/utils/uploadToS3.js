import axios from "axios";
import api from "../api/api.js";

export const uploadToS3 = async (file, folder) => {
  if (!file) return null;

  // Get pre-signed URL
  const { data } = await api.post("/s3/presigned-url", {
    fileName: file.name,
    fileType: file.type,
    folder,
  });

  // Upload directly to S3
  await axios.put(data.uploadUrl, file, {
    headers: {
      "Content-Type": file.type,
    },
  });

  // Return S3 object key
  return data.key;
};
