import { cloudinary } from "../config/cloudconfig.js";

export const GivePublicId = (Url) => {
  const splitUrl = Url.split("/upload/");
  const pathWithVersion = splitUrl[1];
  const publicId = pathWithVersion
    .replace(/^v\d+\//, "")
    .replace(/\.[^/.]+$/, "");
  return publicId;
};

export const DeletePublicId = async (publicId, resourceType = "image") => {
  try {
    console.log("Deleting:", publicId, resourceType);

    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });

    if (result.result !== "ok") {
      return {
        success: false,
        message: `${resourceType} not found`,
      };
    }

    return {
      success: true,
      message: `${resourceType} removed successfully`,
    };
  } catch (error) {
    return {
      success: false,
      message: error.message,
    };
  }
};
