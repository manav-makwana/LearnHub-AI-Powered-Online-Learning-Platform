import { z } from "zod";

// ---------------- IMAGE ----------------

const imageSchema = z
  .instanceof(File)
  .refine((file) => file.type.startsWith("image/"), {
    message: "Only image files are allowed",
  })
  .refine((file) => file.size <= 5 * 1024 * 1024, {
    message: "Image size must be less than 5MB",
  });

// ---------------- VIDEO ----------------

const videoSchema = z
  .instanceof(File)
  .refine((file) => file.type.startsWith("video/"), {
    message: "Only video files are allowed",
  })
  .refine((file) => file.size <= 500 * 1024 * 1024, {
    message: "Video size must be less than 500MB",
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

    language: z.string().trim().min(2, "Language is required"),

    image: z.union([imageSchema, z.null(), z.undefined()]),

    previewVideo: z.union([videoSchema, z.null(), z.undefined()]),
  })
  .refine((data) => data.Dprice <= data.Oprice, {
    path: ["Dprice"],
    message: "Discount price cannot be greater than original price",
  });

// ---------------- VIDEO ----------------

const editVideoSchema = z
  .object({
    _id: z.string().optional(),

    title: z.string().trim().min(3, "Video title is required"),

    order: z.number().optional(),

    lectureUrl: z.string().optional(),

    file: z.union([videoSchema, z.null(), z.undefined()]),
  })
  .superRefine((data, ctx) => {
    if (!data.lectureUrl && !data.file) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["file"],
        message: "Video file is required",
      });
    }
  });

// ---------------- SECTION ----------------

const editSection = z.object({
  _id: z.string().optional(),

  sectionTitle: z
    .string()
    .trim()
    .min(3, "Section title is required"),

  sectionOrder: z.number().optional(),

  videos: z
    .array(editVideoSchema)
    .min(1, "Each section must contain at least one video"),
});

export const editSectionSchema = z
  .array(editSection)
  .min(1, "At least one section is required");