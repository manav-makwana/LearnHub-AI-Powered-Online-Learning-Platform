import { z } from "zod";

export const emailSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});

export const passwordSchema = z
  .object({

    email: z.string().trim().email("Please enter a valid email address"),

    oldPassword: z.string().min(8, "Current password is required"),

    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain one uppercase letter")
      .regex(/[a-z]/, "Must contain one lowercase letter")
      .regex(/[0-9]/, "Must contain one number")
      .regex(/[^A-Za-z0-9]/, "Must contain one special character"),
  })
  .refine((data) => data.oldPassword !== data.newPassword, {
    path: ["newPassword"],
    message: "New password cannot be the same as your current password",
  });
