import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { s3 } from "../config/awsS3.js";

export const deleteS3Object = async (key) => {
  if (!key) return;

  try {
    await s3.send(
      new DeleteObjectCommand({
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: key,
      }),
    );
    return {
      success: true,
    };
  } catch (error) {
    console.log(error);
    return {
      success: false,
    };
  }

  console.log(`deleted ${key}`);
};
