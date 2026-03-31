import Order from "../models/Order.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import getCartSummary from "../utils/calculateCartTotals.js";
import sanitizePopulatedCartItems from "../utils/sanitizeCartItems.js";
import { validateDeliveryAddress } from "../utils/validators.js";

const PAYMENT_STATUSES = ["pending", "paid", "failed"];
const ORDER_STATUSES = ["placed", "confirmed", "preparing", "waiting_for_delivery", "out_for_delivery", "delivered", "cancelled"];

const buildOrderFromCart = (cartItems, paymentMethod, deliveryAddress, paymentMeta = {}) => {
  const summary = getCartSummary(cartItems);

  return {
    restaurant: summary.restaurant._id,
    items: cartItems.map((item) => ({
      menuItem: item.menuItem._id,
      name: item.menuItem.name,
      image: item.menuItem.image,
      quantity: item.quantity,
      unitPrice: item.menuItem.discountPrice || item.menuItem.price,
    })),
    subtotal: summary.subtotal,
    deliveryFee: summary.deliveryFee,
    taxAmount: summary.taxAmount,
    totalAmount: summary.totalAmount,
    paymentMethod,
    deliveryAddress,
    ...paymentMeta,
  };
};

const getPopulatedUser = (userId) =>
  User.findById(userId).populate({
    path: "cartItems.menuItem",
    populate: { path: "restaurant", model: "Restaurant" },
  });

const syncMissingUserPhone = (user, deliveryAddress) => {
  if (!user.phone && deliveryAddress?.phone) {
    user.phone = deliveryAddress.phone;
  }
};

export const placeCashOnDeliveryOrder = asyncHandler(async (req, res) => {
  const user = await getPopulatedUser(req.user._id);
  const cartItems = await sanitizePopulatedCartItems(user);
  const deliveryAddress = validateDeliveryAddress(req.body.deliveryAddress);

  if (!cartItems.length) {
    const error = new Error("Your cart is empty");
    error.statusCode = 400;
    throw error;
  }

  const order = await Order.create({
    user: user._id,
    ...buildOrderFromCart(cartItems, "cod", deliveryAddress, {
      paymentStatus: "pending",
    }),
  });

  user.cartItems = [];
  syncMissingUserPhone(user, deliveryAddress);
  await user.save();

  res.status(201).json({
    success: true,
    order,
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .populate("restaurant", "name image deliveryTime")
    .populate("deliveryPerson", "name phone")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    orders,
  });
});

export const getAllOrders = asyncHandler(async (_req, res) => {
  const orders = await Order.find()
    .populate("restaurant", "name")
    .populate("user", "name email phone")
    .populate("deliveryPerson", "name phone")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    orders,
  });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  const nextStatus = req.body.status;

  if (!order) {
    const error = new Error("Order not found");
    error.statusCode = 404;
    throw error;
  }

  if (!ORDER_STATUSES.includes(nextStatus)) {
    const error = new Error(`Status must be one of: ${ORDER_STATUSES.join(", ")}`);
    error.statusCode = 400;
    throw error;
  }

  order.status = nextStatus;
  await order.save();

  res.json({
    success: true,
    order,
  });
});

export const updatePaymentStatus = asyncHandler(async (req, res) => {
  const { paymentStatus } = req.body;

  if (!PAYMENT_STATUSES.includes(paymentStatus)) {
    const error = new Error("Payment status must be one of: pending, paid, failed");
    error.statusCode = 400;
    throw error;
  }

  const order = await Order.findById(req.params.id)
    .populate("restaurant", "name")
    .populate("user", "name email phone");

  if (!order) {
    const error = new Error("Order not found");
    error.statusCode = 404;
    throw error;
  }

  order.paymentStatus = paymentStatus;
  await order.save();

  res.json({
    success: true,
    order,
  });
});

export const createPaidOrder = async ({
  userId,
  deliveryAddress,
  razorpayOrderId,
  razorpayPaymentId,
}) => {
  const user = await getPopulatedUser(userId);
  const cartItems = await sanitizePopulatedCartItems(user);
  const validatedAddress = validateDeliveryAddress(deliveryAddress);

  if (!cartItems.length) {
    const error = new Error("Your cart is empty");
    error.statusCode = 400;
    throw error;
  }

  const order = await Order.create({
    user: user._id,
    ...buildOrderFromCart(cartItems, "online", validatedAddress, {
      paymentStatus: "paid",
      razorpayOrderId,
      razorpayPaymentId,
    }),
  });

  user.cartItems = [];
  syncMissingUserPhone(user, validatedAddress);
  await user.save();

  return order;
};
