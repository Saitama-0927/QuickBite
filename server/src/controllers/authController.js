import crypto from "node:crypto";

import { OAuth2Client } from "google-auth-library";

import DeliveryPerson from "../models/DeliveryPerson.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import generateToken from "../utils/generateToken.js";
import sanitizePopulatedCartItems from "../utils/sanitizeCartItems.js";
import {
  optionalPhone,
  requireEmail,
  requireLoginPassword,
  requirePassword,
  requireText,
  validateDeliveryAddress,
} from "../utils/validators.js";

const createGoogleClient = () => new OAuth2Client();

const buildAuthResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  avatar: user.avatar,
  role: user.role,
  addresses: user.addresses,
  token: generateToken(user._id),
});

const buildGoogleUserPayload = async (credential) => {
  if (!process.env.GOOGLE_CLIENT_ID) {
    const error = new Error("Google authentication is not configured on the server");
    error.statusCode = 500;
    throw error;
  }

  if (!credential) {
    const error = new Error("Google ID token is required");
    error.statusCode = 400;
    throw error;
  }

  let ticket;

  try {
    const googleClient = createGoogleClient();
    ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
  } catch (requestError) {
    const error = new Error(
      requestError.message ||
        "Google token verification failed. Check that the same Google Client ID is set in the app and server, then restart them.",
    );
    error.statusCode = 401;
    throw error;
  }

  const payload = ticket.getPayload();

  if (!payload?.email || !payload.email_verified) {
    const error = new Error("Google account email could not be verified");
    error.statusCode = 401;
    throw error;
  }

  return {
    email: payload.email.toLowerCase().trim(),
    name: payload.name?.trim() || "QuickBite User",
    avatar: payload.picture?.trim() || "",
  };
};

const generatePlaceholderPassword = () => crypto.randomBytes(24).toString("hex");

export const registerUser = asyncHandler(async (req, res) => {
  const name = requireText(req.body.name, "Name", { min: 2, max: 80 });
  const email = requireEmail(req.body.email);
  const password = requirePassword(req.body.password);
  const phone = optionalPhone(req.body.phone);
  const role = req.body.role || "customer"; // Allow role selection, default to customer

  // Validate role
  const validRoles = ["customer", "delivery_person"];
  if (!validRoles.includes(role)) {
    const error = new Error(`Invalid role. Must be one of: ${validRoles.join(", ")}`);
    error.statusCode = 400;
    throw error;
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    const error = new Error("A user with this email already exists");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.create({ name, email, password, phone, role });

  // Create DeliveryPerson profile if registering as delivery person
  if (role === "delivery_person") {
    await DeliveryPerson.create({ user: user._id });
  }

  res.status(201).json({
    success: true,
    user: buildAuthResponse(user),
  });
});

export const loginUser = asyncHandler(async (req, res) => {
  const email = requireEmail(req.body.email);
  const password = requireLoginPassword(req.body.password);

  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password))) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  res.json({
    success: true,
    user: buildAuthResponse(user),
  });
});

export const googleLoginUser = asyncHandler(async (req, res) => {
  const { credential } = req.body;
  const role = req.body.role || "customer"; // Allow role selection, default to customer
  const { email, name, avatar } = await buildGoogleUserPayload(credential);

  // Validate role
  const validRoles = ["customer", "delivery_person"];
  if (!validRoles.includes(role)) {
    const error = new Error(`Invalid role. Must be one of: ${validRoles.join(", ")}`);
    error.statusCode = 400;
    throw error;
  }

  let user = await User.findOne({ email });

  if (!user) {
    user = await User.create({
      email,
      name,
      password: generatePlaceholderPassword(),
      phone: "",
      avatar,
      role,
    });

    // Create DeliveryPerson profile if registering as delivery person
    if (role === "delivery_person") {
      await DeliveryPerson.create({ user: user._id });
    }
  } else {
    let shouldSave = false;

    if (!user.name && name) {
      user.name = name;
      shouldSave = true;
    }

    if (avatar && user.avatar !== avatar) {
      user.avatar = avatar;
      shouldSave = true;
    }

    if (shouldSave) {
      await user.save();
    }
  }

  res.json({
    success: true,
    user: buildAuthResponse(user),
  });
});

export const googleAdminLoginUser = asyncHandler(async (req, res) => {
  const { credential } = req.body;
  const { email, name, avatar } = await buildGoogleUserPayload(credential);

  const user = await User.findOne({ email });

  if (!user || user.role !== "admin") {
    const error = new Error("This Google account is not authorized for admin access");
    error.statusCode = 403;
    throw error;
  }

  let shouldSave = false;

  if (!user.name && name) {
    user.name = name;
    shouldSave = true;
  }

  if (avatar && user.avatar !== avatar) {
    user.avatar = avatar;
    shouldSave = true;
  }

  if (shouldSave) {
    await user.save();
  }

  res.json({
    success: true,
    user: buildAuthResponse(user),
  });
});

export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .select("-password")
    .populate({
      path: "cartItems.menuItem",
      populate: { path: "restaurant", model: "Restaurant" },
    });

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  await sanitizePopulatedCartItems(user);

  res.json({
    success: true,
    user,
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  if (typeof req.body.name !== "undefined") {
    user.name = requireText(req.body.name, "Name", { min: 2, max: 80 });
  }

  if (typeof req.body.phone !== "undefined") {
    user.phone = optionalPhone(req.body.phone);
  }

  if (Array.isArray(req.body.addresses)) {
    user.addresses = req.body.addresses.map(validateDeliveryAddress);
  }

  if (req.body.password) {
    user.password = requirePassword(req.body.password);
  }

  const updatedUser = await user.save();

  res.json({
    success: true,
    user: buildAuthResponse(updatedUser),
  });
});
