import MenuItem from "../models/MenuItem.js";
import Order from "../models/Order.js";
import Restaurant from "../models/Restaurant.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getDashboardMetrics = asyncHandler(async (_req, res) => {
  const [users, restaurants, menuItems, orders, revenueData, recentOrders] =
    await Promise.all([
      User.countDocuments({ role: "customer" }),
      Restaurant.countDocuments(),
      MenuItem.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([
        { $match: { paymentStatus: "paid" } },
        { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" } } },
      ]),
      Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("restaurant", "name")
        .populate("user", "name"),
    ]);

  res.json({
    success: true,
    metrics: {
      users,
      restaurants,
      menuItems,
      orders,
      totalRevenue: revenueData[0]?.totalRevenue || 0,
    },
    recentOrders,
  });
});
