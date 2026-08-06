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
  });

  const Course = mongoose.model("Course", courseSchema);

  export default Course;
