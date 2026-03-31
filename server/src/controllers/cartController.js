import MenuItem from "../models/MenuItem.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import getCartSummary from "../utils/calculateCartTotals.js";
import sanitizePopulatedCartItems from "../utils/sanitizeCartItems.js";
import { parseObjectId, parsePositiveInteger } from "../utils/validators.js";

const populateCart = (userId) =>
  User.findById(userId)
    .select("cartItems")
    .populate({
      path: "cartItems.menuItem",
      populate: { path: "restaurant", model: "Restaurant" },
    });

const sendCartResponse = async (userId, res) => {
  const user = await populateCart(userId);
  const cartItems = await sanitizePopulatedCartItems(user);

  const summary = cartItems.length
    ? getCartSummary(cartItems)
    : { subtotal: 0, deliveryFee: 0, taxAmount: 0, totalAmount: 0, restaurant: null };

  res.json({
    success: true,
    cartItems,
    summary,
  });
};

export const getCart = asyncHandler(async (req, res) => {
  await sendCartResponse(req.user._id, res);
});

export const addToCart = asyncHandler(async (req, res) => {
  const menuItemId = parseObjectId(req.body.menuItemId, "Menu item");
  const quantity = parsePositiveInteger(req.body.quantity ?? 1, "Quantity", { min: 1, max: 20 });

  const menuItem = await MenuItem.findById(menuItemId).populate("restaurant");
  if (!menuItem || !menuItem.isAvailable || !menuItem.restaurant) {
    const error = new Error("Menu item is not available");
    error.statusCode = 404;
    throw error;
  }

  const user = await User.findById(req.user._id).populate({
    path: "cartItems.menuItem",
    populate: { path: "restaurant", model: "Restaurant" },
  });
  const cartItems = await sanitizePopulatedCartItems(user);

  const existingRestaurantId = cartItems[0]?.menuItem?.restaurant?._id;
  if (
    existingRestaurantId &&
    String(existingRestaurantId) !== String(menuItem.restaurant._id)
  ) {
    const error = new Error(
      "Only one restaurant can be ordered at a time. Clear your cart before switching.",
    );
    error.statusCode = 400;
    throw error;
  }

  const existingItem = user.cartItems.find((item) => String(item.menuItem?._id) === String(menuItemId));

  if (existingItem) {
    existingItem.quantity = parsePositiveInteger(existingItem.quantity + quantity, "Quantity", {
      min: 1,
      max: 20,
    });
  } else {
    user.cartItems.push({ menuItem: menuItemId, quantity });
  }

  await user.save();
  await sendCartResponse(req.user._id, res);
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const itemId = parseObjectId(req.params.itemId, "Cart item");
  const user = await User.findById(req.user._id);

  const cartItem = user.cartItems.id(itemId);
  if (!cartItem) {
    const error = new Error("Cart item not found");
    error.statusCode = 404;
    throw error;
  }

  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > 20) {
    const error = new Error("Quantity must be between 0 and 20");
    error.statusCode = 400;
    throw error;
  }

  if (quantity === 0) {
    cartItem.deleteOne();
  } else {
    cartItem.quantity = quantity;
  }

  await user.save();
  await sendCartResponse(req.user._id, res);
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const itemId = parseObjectId(req.params.itemId, "Cart item");
  const cartItem = user.cartItems.id(itemId);

  if (!cartItem) {
    const error = new Error("Cart item not found");
    error.statusCode = 404;
    throw error;
  }

  cartItem.deleteOne();
  await user.save();
  await sendCartResponse(req.user._id, res);
});

export const clearCart = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.cartItems = [];
  await user.save();

  res.json({
    success: true,
    message: "Cart cleared successfully",
  });
});
