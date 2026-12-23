import axios from "axios";
import api from "../api/api.js";

export const uploadToS3 = async (file, folder, onProgress) => {
  if (!file) return null;

  const { data } = await api.post("/s3/presigned-url", {
    fileName: file.name,
    fileType: file.type,
    folder,
  });

  await axios.put(data.uploadUrl, file, {
    headers: {
      "Content-Type": file.type,
    },

    onUploadProgress: (event) => {
      if (event.total) {
        const percentage = Math.round((event.loaded / event.total) * 100);

        onProgress?.(percentage);
      }
    },
  });

  onProgress?.(100);

  return data.key;
};
