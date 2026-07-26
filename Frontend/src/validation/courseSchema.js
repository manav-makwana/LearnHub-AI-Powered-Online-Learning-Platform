import { z } from "zod";

export const courseSchema = z
  .object({
    title: z.string().trim().min(5, "Title must be at least 5 characters"),

    description: z
      .string()
      .trim()
      .min(20, "Description must be at least 20 characters"),

    created_by: z.string().trim().min(3, "Instructor name is required"),

    Oprice: z.coerce.number().positive("Original price must be greater than 0"),

    Dprice: z.coerce.number().positive("Discount price must be greater than 0"),

    category: z.string().min(1, "Select category"),

    subCategory: z.string().min(1, "Select subcategory"),

    mainContent: z.string().trim().min(10, "Main content is required"),

    language: z.string().min(1, "Language is required"),

    image: z.instanceof(File, {
      message: "Course image is required",
    }),

    previewVideo: z.instanceof(File, {
      message: "Preview video is required",
    }),
  })
  .refine((data) => data.Dprice <= data.Oprice, {
    message: "Discount price cannot be greater than Original price",
    path: ["Dprice"],
  });

export const sectionSchema = z
  .array(
    z.object({
      sectionTitle: z.string().trim().min(3, "Section title is required"),

      videos: z
        .array(
          z.object({
            title: z.string().trim().min(3, "Video title is required"),

            file: z.instanceof(File, {
              message: "Video file is required",
            }),
          }),
        )
        .min(1, "Each section must contain at least one video"),
    }),
  )
  .min(1, "At least one section is required");
