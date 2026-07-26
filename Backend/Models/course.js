import mongoose, { Schema } from "mongoose";
import Review from "./review.js";
import { GivePublicId, DeletePublicId } from "../util/CloudnaryDelete.js";

const videoSchema = new Schema({
  title: {
    type: String,
    required: true,
  },
  lectureUrl: {
    type: String,
    required: true,
  },
  duration: {
    type: Number,
  },
  order: {
    type: Number,
    required: true,
  },
});

const sectionSchema = new Schema({
  sectionTitle: {
    type: String,
    required: true,
  },
  sectionOrder: {
    type: Number,
    required: true,
  },
  videos: [videoSchema],
});

const courseSchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    created_by: {
      type: String,
      required: true,
    },
    Oprice: {
      type: Number,
      required: true,
    },
    Dprice: {
      type: Number,
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    subCategory: {
      type: String,
      required: true,
    },
    mainContent: {
      type: String,
      required: true,
    },
    language: {
      type: String,
      required: true,
    },
    previewVideo: {
      type: String,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    reviews: [
      {
        type: Schema.Types.ObjectId,
        ref: "Review",
      },
    ],
    courseVideos: [sectionSchema],
  },
  { timestamps: true },
);

courseSchema.post("findOneAndDelete", async (course) => {
  if (course) {
    await Review.deleteMany({ _id: { $in: course.reviews } });
  }
  if (course.image) {
    const publicId = GivePublicId(course.image);
    const result = await DeletePublicId(publicId);
    if (result.success) {
      console.log("image delete from cloudnary");
    }
  }
  if (course.previewVideo) {
    const publicId = GivePublicId(course.previewVideo);
    const result = await DeletePublicId(publicId, "video");
    if (result.success) {
      console.log("previewVideo delete from cloudnary");
    }
  }
  if (course.courseVideos?.length) {
    for (const section of course.courseVideos) {
      for (const video of section.videos || []) {
        if (video) {
          const publicId = GivePublicId(video.lectureUrl);
          const result = await DeletePublicId(publicId, "video");

          if (result.success) {
            console.log("course video deleted from cloudinary");
          }
        }
      }
    }
  }
});

const Course = mongoose.model("Course", courseSchema);

export default Course;
