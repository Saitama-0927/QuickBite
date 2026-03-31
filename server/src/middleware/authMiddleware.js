import jwt from "jsonwebtoken";

import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";

export const protect = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    const error = new Error("Not authorized, token missing");
    error.statusCode = 401;
    throw error;
  }

  const token = authHeader.split(" ")[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  req.user = await User.findById(decoded.userId).select("-password");

  if (!req.user) {
    const error = new Error("User not found");
    error.statusCode = 401;
    throw error;
  }

  next();
});

export const adminOnly = (req, _res, next) => {
  if (req.user?.role !== "admin") {
    const error = new Error("Admin access required");
    error.statusCode = 403;
    throw error;
  }

  next();
};

export const deliveryPersonOnly = (req, _res, next) => {
  if (req.user?.role !== "delivery_person") {
    const error = new Error("Delivery person access required");
    error.statusCode = 403;
    throw error;
  }

  next();
};
