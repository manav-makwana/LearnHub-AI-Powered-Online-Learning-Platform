import { z } from "zod";

// ---------------- Course ----------------
export const editCourseSchema = z
  .object({
    title: z.string().trim().min(5, "Title must be at least 5 characters"),

    description: z
      .string()
      .trim()
      .min(20, "Description must be at least 20 characters"),

    created_by: z.string().trim().min(3, "Instructor name is required"),

    Oprice: z.coerce
      .number({
        invalid_type_error: "Original price must be a number",
      })
      .positive("Original price must be greater than 0"),

    Dprice: z.coerce
      .number({
        invalid_type_error: "Discount price must be a number",
      })
      .nonnegative("Discount price cannot be negative"),

    category: z.string().trim().min(1, "Category is required"),

    subCategory: z.string().trim().min(1, "Sub-category is required"),

    mainContent: z.string().trim().min(5, "Main content is required"),

    language: z.string().trim().min(2, "Language is required"),

    videoMeta: z.union([z.string(), z.array(z.string())]).optional(),

    // JSON string received from frontend
    sections: z.string().min(1, "Sections data is required"),
  })
  .refine((data) => data.Dprice <= data.Oprice, {
    path: ["Dprice"],
    message: "Discount price cannot be greater than original price",
  });

// ---------------- Sections ----------------

const videoSchema = z.object({
  title: z.string().trim().min(3, "Video title is required"),

  order: z.coerce.number().positive(),

  // Existing videos have lectureUrl.
  // Newly added videos can have an empty string and will be
  // validated in the controller against uploaded files.
  lectureUrl: z.string().optional(),
});

const sectionSchema = z.object({
  sectionTitle: z.string().trim().min(3, "Section title is required"),

  sectionOrder: z.coerce.number().positive(),

  videos: z
    .array(videoSchema)
    .min(1, "Each section must contain at least one video"),
});

export const editSectionSchema = z
  .array(sectionSchema)
  .min(1, "At least one section is required");
