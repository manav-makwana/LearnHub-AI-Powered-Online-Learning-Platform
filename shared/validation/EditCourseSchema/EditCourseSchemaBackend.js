import { z } from "zod";

// ---------------- VIDEO ----------------

const videoSchema = z.object({
  _id: z.string().optional(),

  title: z.string().trim().min(3, "Video title is required"),

  lectureUrl: z
    .string()
    .trim()
    .min(1, "Lecture video is required"),

  order: z.coerce.number(),
});

// ---------------- SECTION ----------------

const sectionSchema = z.object({
  _id: z.string().optional(),

  sectionTitle: z
    .string()
    .trim()
    .min(3, "Section title is required"),

  sectionOrder: z.coerce.number(),

  videos: z
    .array(videoSchema)
    .min(1, "Each section must contain at least one video"),
});

// ---------------- COURSE ----------------

export const editCourseSchema = z
  .object({
    title: z.string().trim().min(5, "Title must be at least 5 characters"),

    description: z
      .string()
      .trim()
      .min(20, "Description must be at least 20 characters"),

    created_by: z
      .string()
      .trim()
      .min(3, "Instructor name is required"),

    Oprice: z.coerce
      .number()
      .positive("Original price must be greater than 0"),

    Dprice: z.coerce
      .number()
      .nonnegative("Discount price cannot be negative"),

    category: z.string().min(1, "Category is required"),

    subCategory: z.string().min(1, "Sub-category is required"),

    mainContent: z
      .string()
      .trim()
      .min(5, "Main content is required"),

    language: z
      .string()
      .trim()
      .min(2, "Language is required"),

    image: z
      .string()
      .trim()
      .min(1, "Course image is required"),

    previewVideo: z
      .string()
      .trim()
      .min(1, "Preview video is required"),

    courseVideos: z
      .array(sectionSchema)
      .min(1, "At least one section is required"),
  })
  .refine((data) => data.Dprice <= data.Oprice, {
    path: ["Dprice"],
    message: "Discount price cannot be greater than original price",
  });