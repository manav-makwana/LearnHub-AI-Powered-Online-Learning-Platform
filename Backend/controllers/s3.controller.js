import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3 } from "../config/awsS3.js";

export const generateUploadUrl = async (req, res) => {
  try {
    const { fileName, fileType, folder } = req.body;

    const key = `${folder}/${Date.now()}-${fileName}`;

    const command = new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key,
      ContentType: fileType,
    });

    const uploadUrl = await getSignedUrl(s3, command, {
      expiresIn: 300, // 5 minutes
    });

    res.json({
      uploadUrl,
      key,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};