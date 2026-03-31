import Order from "../models/Order.js";
import asyncHandler from "../utils/asyncHandler.js";

const AVAILABLE_ORDER_STATUSES = ["placed", "confirmed", "preparing"];
const ACTIVE_DELIVERY_STATUSES = ["waiting_for_delivery", "out_for_delivery"];

const withResolvedCustomerPhone = (orderDoc) => {
  const order = orderDoc?.toObject ? orderDoc.toObject() : orderDoc;

  if (!order?.user) {
    return order;
  }

  return {
    ...order,
    user: {
      ...order.user,
      phone: order.user.phone || order.deliveryAddress?.phone || "",
    },
  };
};

export const getAvailableOrders = asyncHandler(async (req, res) => {
  const deliveryPersonId = req.user._id;

  // Check if delivery person already has an active delivery
  const activeDelivery = await Order.findOne({
    deliveryPerson: deliveryPersonId,
    status: { $in: ACTIVE_DELIVERY_STATUSES },
  });

  if (activeDelivery) {
    // Return empty list if they already have an active delivery
    res.json({
      success: true,
      orders: [],
      message: "You have an active delivery in progress. Complete it before accepting new orders.",
    });
    return;
  }

  const orders = await Order.find({
    status: { $in: AVAILABLE_ORDER_STATUSES },
    deliveryPerson: null,
  })
    .populate("restaurant", "name location")
    .populate("user", "name phone")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    orders: orders.map(withResolvedCustomerPhone),
  });
});

export const acceptOrder = asyncHandler(async (req, res) => {
  const orderId = req.params.id;
  const deliveryPersonId = req.user._id;

  const order = await Order.findById(orderId);

  if (!order) {
    const error = new Error("Order not found");
    error.statusCode = 404;
    throw error;
  }

  if (order.deliveryPerson) {
    const error = new Error("This order has already been assigned to a delivery person");
    error.statusCode = 400;
    throw error;
  }

  if (!AVAILABLE_ORDER_STATUSES.includes(order.status)) {
    const error = new Error(
      `Cannot accept order with status: ${order.status}. Only orders in ${AVAILABLE_ORDER_STATUSES.join(", ")} can be accepted.`,
    );
    error.statusCode = 400;
    throw error;
  }

  order.deliveryPerson = deliveryPersonId;
  order.status = "waiting_for_delivery";
  order.assignedAt = new Date();
  await order.save();

  const populatedOrder = await Order.findById(orderId)
    .populate("restaurant", "name location")
    .populate("user", "name email phone")
    .populate("deliveryPerson", "name phone");

  res.json({
    success: true,
    message: "Order accepted successfully",
    order: withResolvedCustomerPhone(populatedOrder),
  });
});

export const getMyDeliveries = asyncHandler(async (req, res) => {
  const deliveryPersonId = req.user._id;

  // Get only active and recently completed deliveries
  const orders = await Order.find({
    deliveryPerson: deliveryPersonId,
    status: { $in: [...ACTIVE_DELIVERY_STATUSES, "delivered", "cancelled"] },
  })
    .populate("restaurant", "name location")
    .populate("user", "name phone email")
    .sort({ assignedAt: -1 });

  res.json({
    success: true,
    orders: orders.map(withResolvedCustomerPhone),
  });
});

export const updateDeliveryStatus = asyncHandler(async (req, res) => {
  const orderId = req.params.id;
  const deliveryPersonId = req.user._id;
  const { status } = req.body;

  const updatableStatuses = ["out_for_delivery", "delivered", "cancelled"];

  if (!updatableStatuses.includes(status)) {
    const error = new Error(
      `Invalid status. Delivery person can only update to: ${updatableStatuses.join(", ")}`,
    );
    error.statusCode = 400;
    throw error;
  }

  const order = await Order.findById(orderId);

  if (!order) {
    const error = new Error("Order not found");
    error.statusCode = 404;
    throw error;
  }

  if (order.deliveryPerson.toString() !== deliveryPersonId.toString()) {
    const error = new Error("You are not assigned to this order");
    error.statusCode = 403;
    throw error;
  }

  order.status = status;
  await order.save();

  const populatedOrder = await Order.findById(orderId)
    .populate("restaurant", "name location")
    .populate("user", "name phone email")
    .populate("deliveryPerson", "name phone");

  res.json({
    success: true,
    message: "Order status updated successfully",
    order: withResolvedCustomerPhone(populatedOrder),
  });
});
