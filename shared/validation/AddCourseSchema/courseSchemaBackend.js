import { z } from "zod";

// Section Schema
const sectionSchema = z
  .array(
    z.object({
      sectionTitle: z
        .string()
        .trim()
        .min(3, "Section title is required"),

      videos: z
        .array(
          z.object({
            title: z
              .string()
              .trim()
              .min(3, "Video title is required"),

            file: z
              .object({
                fieldname: z.string(),
                originalname: z.string(),
                mimetype: z
                  .string()
                  .startsWith("video/", "Invalid video file"),
                path: z.string(),
              })
              .optional(),
          })
        )
        .min(1, "Each section must contain at least one video"),
    })
  )
  .min(1, "At least one section is required");

// Create Course Schema
export const createCourseSchema = z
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
      .positive("Discount price must be greater than 0"),

    category: z.string().min(1, "Select category"),

    subCategory: z.string().min(1, "Select subcategory"),

    mainContent: z
      .string()
      .trim()
      .min(5, "Main content is required"),

    language: z.string().min(1, "Language is required"),

    image: z
      .object({
        fieldname: z.literal("image"),
        originalname: z.string(),
        mimetype: z.string().startsWith("image/", "Invalid image file"),
        path: z.string(),
      })
      .optional(),

    previewVideo: z
      .object({
        fieldname: z.literal("previewVideo"),
        originalname: z.string(),
        mimetype: z.string().startsWith(
          "video/",
          "Invalid preview video"
        ),
        path: z.string(),
      })
      .optional(),

    sections: sectionSchema,
  })
  .superRefine((data, ctx) => {
    if (!data.image) {
      ctx.addIssue({
        code: "custom",
        path: ["image"],
        message: "Course image is required",
      });
    }

    if (!data.previewVideo) {
      ctx.addIssue({
        code: "custom",
        path: ["previewVideo"],
        message: "Preview video is required",
      });
    }

    if (data.Dprice > data.Oprice) {
      ctx.addIssue({
        code: "custom",
        path: ["Dprice"],
        message:
          "Discount price cannot be greater than Original price",
      });
    }
  });

export { sectionSchema };