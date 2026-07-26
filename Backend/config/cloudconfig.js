import dotenv from "dotenv";
dotenv.config();
import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";

// cloudnary config
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    // images and profile image
    if (file.fieldname === "image" || file.fieldname === "profileImage") {
      return {
        folder: "Video_Host/course_images",
        resource_type: "image",
      };
    }

    // preview video
    if (file.fieldname === "previewVideo") {
      return {
        folder: "Video_Host/course_videos",
        resource_type: "video",
      };
    }

    // course video
    if (file.fieldname === "videos") {
      return {
        folder: "Video_Host/course_coursevideos",
        resource_type: "video",
      };
    }
    return {};
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 100 * 1024 * 1024, // 500MB
  },
});

export { upload, cloudinary };
