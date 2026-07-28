import { z } from "zod";

const fileSchema = z.instanceof(File);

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
      .positive("Discount price must be greater than 0"),

    category: z.string().min(1, "Select category"),

    subCategory: z.string().min(1, "Select subcategory"),

    mainContent: z
      .string()
      .trim()
      .min(5, "Main content is required"),

    language: z.string().min(1, "Language is required"),

    // existing data from database
    existingImage: z.string().optional(),

    existingPreviewVideo: z.string().optional(),

    // new uploads
    image: fileSchema.optional(),

    previewVideo: fileSchema.optional(),
  })
  .superRefine((data, ctx) => {
    // image
    if (!data.image && !data.existingImage) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["image"],
        message: "Course image is required",
      });
    }

    // preview video
    if (!data.previewVideo && !data.existingPreviewVideo) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["previewVideo"],
        message: "Preview video is required",
      });
    }

    if (data.Dprice > data.Oprice) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["Dprice"],
        message: "Discount price cannot be greater than Original price",
      });
    }
  });

export const editSectionSchema = z
  .array(
    z.object({
      _id: z.string().optional(),

      sectionTitle: z
        .string()
        .trim()
        .min(3, "Section title is required"),

      videos: z
        .array(
          z
            .object({
              _id: z.string().optional(),

              title: z
                .string()
                .trim()
                .min(3, "Video title is required"),

              // existing video url
              lectureUrl: z.string().optional(),

              // new uploaded file
              file: fileSchema.optional(),
            })
            .superRefine((video, ctx) => {
              // Require either an existing URL OR a newly uploaded file
              if (!video.lectureUrl && !video.file) {
                ctx.addIssue({
                  code: z.ZodIssueCode.custom,
                  path: ["file"],
                  message: "Video file is required",
                });
              }
            })
        )
        .min(1, "Each section must contain at least one video"),
    })
  )
  .min(1, "At least one section is required");