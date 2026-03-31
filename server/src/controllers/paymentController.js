import crypto from "crypto";
import Razorpay from "razorpay";

import Order from "../models/Order.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import getCartSummary from "../utils/calculateCartTotals.js";
import sanitizePopulatedCartItems from "../utils/sanitizeCartItems.js";
import { assert, validateDeliveryAddress } from "../utils/validators.js";
import { createPaidOrder } from "./orderController.js";

const createRazorpayClient = () =>
  new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });

export const createPaymentOrder = asyncHandler(async (req, res) => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    const error = new Error("Razorpay environment variables are missing");
    error.statusCode = 500;
    throw error;
  }

  const user = await User.findById(req.user._id).populate({
    path: "cartItems.menuItem",
    populate: { path: "restaurant", model: "Restaurant" },
  });
  const cartItems = await sanitizePopulatedCartItems(user);

  if (!cartItems.length) {
    const error = new Error("Your cart is empty");
    error.statusCode = 400;
    throw error;
  }

  const summary = getCartSummary(cartItems);
  const razorpay = createRazorpayClient();
  const razorpayOrder = await razorpay.orders.create({
    amount: Math.round(summary.totalAmount * 100),
    currency: "INR",
    receipt: `receipt_${Date.now()}`,
  });

  res.json({
    success: true,
    order: razorpayOrder,
    amount: summary.totalAmount,
    key: process.env.RAZORPAY_KEY_ID,
  });
});

export const verifyPayment = asyncHandler(async (req, res) => {
  if (!process.env.RAZORPAY_KEY_SECRET) {
    const error = new Error("Razorpay is not configured on the server");
    error.statusCode = 500;
    throw error;
  }

  const {
    razorpay_order_id: razorpayOrderId,
    razorpay_payment_id: razorpayPaymentId,
    razorpay_signature: razorpaySignature,
    deliveryAddress,
  } = req.body;
  const validatedAddress = validateDeliveryAddress(deliveryAddress);

  assert(Boolean(razorpayOrderId), "Razorpay order id is required");
  assert(Boolean(razorpayPaymentId), "Razorpay payment id is required");
  assert(Boolean(razorpaySignature), "Razorpay signature is required");

  const digest = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  if (digest !== razorpaySignature) {
    const error = new Error("Payment verification failed");
    error.statusCode = 400;
    throw error;
  }

  const existingOrder = await Order.findOne({
    $or: [{ razorpayPaymentId }, { razorpayOrderId }],
  });

  if (existingOrder) {
    res.json({
      success: true,
      order: existingOrder,
    });
    return;
  }

  const order = await createPaidOrder({
    userId: req.user._id,
    deliveryAddress: validatedAddress,
    razorpayOrderId,
    razorpayPaymentId,
  });

  res.status(201).json({
    success: true,
    order,
  });
});
