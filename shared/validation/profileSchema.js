import { z } from "zod";

export const profileSchema = z.object({
  firstname: z
    .string()
    .trim()
    .min(2, "First name must be at least 2 characters")
    .max(30, "First name cannot exceed 30 characters"),

  lastname: z
    .string()
    .trim()
    .min(2, "Last name must be at least 2 characters")
    .max(30, "Last name cannot exceed 30 characters"),

  middlename: z
    .string()
    .trim()
    .max(30, "Middle name cannot exceed 30 characters")
    .optional(),

  number: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10 digit phone number"),

  gender: z.enum(["male", "female", "other"], {
    message: "Please select a gender",
  }),

  birthDate: z.string().min(1, "Birth date is required"),

  bio: z
    .string()
    .max(300, "Bio cannot exceed 300 characters")
    .optional(),

  address: z
    .string()
    .max(200, "Address cannot exceed 200 characters")
    .optional(),

  profileImage: z.any().optional(),
});