import { z } from "zod";

const unsafePattern = /[<>]/;

const sanitizeText = (value) => value.trim().replace(/\s+/g, " ").replace(/[<>]/g, "");

const requiredText = (label, minLength = 1) =>
  z
    .string()
    .trim()
    .min(minLength, `${label} must be at least ${minLength} characters`)
    .refine((value) => !unsafePattern.test(value), `${label} contains invalid characters`)
    .transform(sanitizeText);

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required")
  .email("Enter a valid email address")
  .transform((value) => value.toLowerCase());

export const passwordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters")
  .regex(/\d/, "Password must include at least one number");

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\d{10}$/, "Phone number must be exactly 10 digits");

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export const registerSchema = z
  .object({
    name: requiredText("Name", 2),
    phone: phoneSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Confirm password is required"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords must match",
  });
