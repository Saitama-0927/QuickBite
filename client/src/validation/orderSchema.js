import { z } from "zod";

const unsafePattern = /[<>]/;

const sanitizeText = (value) => value.trim().replace(/\s+/g, " ").replace(/[<>]/g, "");

const requiredText = (label, minLength = 2) =>
  z
    .string()
    .trim()
    .min(minLength, `${label} must be at least ${minLength} characters`)
    .refine((value) => !unsafePattern.test(value), `${label} contains invalid characters`)
    .transform(sanitizeText);

export const quantitySchema = z.number().int().min(1, "Quantity must be at least 1");

export const checkoutSchema = z.object({
  fullName: requiredText("Name", 2),
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Phone number must be exactly 10 digits"),
  street: requiredText("Address", 8),
  city: requiredText("City", 2),
  state: requiredText("State", 2),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Postal code must be exactly 6 digits"),
  landmark: z
    .string()
    .trim()
    .refine((value) => !unsafePattern.test(value), "Landmark contains invalid characters")
    .transform((value) => sanitizeText(value))
    .optional(),
});

export const validateCartItems = (cartItems) => {
  const seenMenuItems = new Set();
  const duplicateItemIds = [];
  const invalidQuantityIds = [];

  cartItems.forEach((item) => {
    const menuItemId = item.menuItem?._id || item.menuItem;

    if (menuItemId) {
      if (seenMenuItems.has(menuItemId)) {
        duplicateItemIds.push(item._id);
      } else {
        seenMenuItems.add(menuItemId);
      }
    }

    if (!quantitySchema.safeParse(Number(item.quantity)).success) {
      invalidQuantityIds.push(item._id);
    }
  });

  return {
    hasIssues: duplicateItemIds.length > 0 || invalidQuantityIds.length > 0,
    duplicateItemIds,
    invalidQuantityIds,
  };
};
