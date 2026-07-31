import {
  DeleteObjectsCommand,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3";
import { s3 } from "../config/awsS3.js";

export const deleteFolder = async (prefix) => {
  console.log(prefix);
  
  try {
    const objects = await s3.send(
      new ListObjectsV2Command({
        Bucket: process.env.AWS_BUCKET_NAME,
        Prefix: prefix,
      })
    );

    console.log(objects);
    

    if (!objects.Contents?.length) {
      return;
    }

    await s3.send(
      new DeleteObjectsCommand({
        Bucket: process.env.AWS_BUCKET_NAME,
        Delete: {
          Objects: objects.Contents.map((obj) => ({
            Key: obj.Key,
          })),
        },
      })
    );

    console.log(`${prefix} deleted`);
  } catch (error) {
    console.log(error);
  }
};