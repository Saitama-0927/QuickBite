import mongoose from "mongoose";

export const createHttpError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

export const assert = (condition, message, statusCode = 400) => {
  if (!condition) {
    throw createHttpError(message, statusCode);
  }
};

export const sanitizeText = (value) =>
  String(value ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[<>]/g, "");

export const requireText = (value, label, { min = 1, max = 500 } = {}) => {
  const text = sanitizeText(value);

  assert(text.length >= min, `${label} must be at least ${min} characters`);
  assert(text.length <= max, `${label} must be ${max} characters or fewer`);

  return text;
};

export const optionalText = (value, { max = 500 } = {}) => {
  const text = sanitizeText(value);

  assert(text.length <= max, `Text must be ${max} characters or fewer`);

  return text;
};

export const requireEmail = (value) => {
  const email = sanitizeText(value).toLowerCase();

  assert(Boolean(email), "Email is required");
  assert(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), "Enter a valid email address");

  return email;
};

export const requirePassword = (value) => {
  const password = String(value ?? "");

  assert(password.length >= 6, "Password must be at least 6 characters");
  assert(/\d/.test(password), "Password must include at least one number");

  return password;
};

export const requireLoginPassword = (value) => {
  const password = String(value ?? "");

  assert(Boolean(password.trim()), "Password is required");

  return password;
};

export const requirePhone = (value, label = "Phone number") => {
  const phone = String(value ?? "").trim();

  assert(/^\d{10}$/.test(phone), `${label} must be exactly 10 digits`);

  return phone;
};

export const optionalPhone = (value) => {
  const phone = String(value ?? "").trim();

  if (!phone) {
    return "";
  }

  return requirePhone(phone);
};

export const requirePostalCode = (value) => {
  const postalCode = String(value ?? "").trim();

  assert(/^\d{6}$/.test(postalCode), "Postal code must be exactly 6 digits");

  return postalCode;
};

export const parseObjectId = (value, label = "Id", { required = true } = {}) => {
  const objectId = String(value ?? "").trim();

  if (!objectId) {
    if (!required) {
      return "";
    }

    throw createHttpError(`${label} is required`);
  }

  assert(mongoose.Types.ObjectId.isValid(objectId), `${label} is invalid`);

  return objectId;
};

export const parsePositiveInteger = (value, label, { min = 1, max = 999 } = {}) => {
  const numericValue = Number(value);

  assert(Number.isInteger(numericValue), `${label} must be a whole number`);
  assert(
    numericValue >= min && numericValue <= max,
    `${label} must be between ${min} and ${max}`,
  );

  return numericValue;
};

export const parseNonNegativeNumber = (value, label, { max = 1000000 } = {}) => {
  const numericValue = Number(value);

  assert(Number.isFinite(numericValue), `${label} must be a valid number`);
  assert(numericValue >= 0, `${label} must be 0 or more`);
  assert(numericValue <= max, `${label} must be ${max} or less`);

  return Number(numericValue.toFixed(2));
};

export const normalizeStringArray = (value) =>
  (Array.isArray(value) ? value : [])
    .map((item) => sanitizeText(item))
    .filter(Boolean);

export const validateDeliveryAddress = (value) => {
  assert(value && typeof value === "object", "Delivery address is required");

  return {
    fullName: requireText(value.fullName, "Full name", { min: 2, max: 80 }),
    phone: requirePhone(value.phone),
    street: requireText(value.street, "Street address", { min: 8, max: 160 }),
    city: requireText(value.city, "City", { min: 2, max: 80 }),
    state: requireText(value.state, "State", { min: 2, max: 80 }),
    postalCode: requirePostalCode(value.postalCode),
    landmark: optionalText(value.landmark, { max: 120 }),
  };
};
