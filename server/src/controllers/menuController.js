import MenuItem from "../models/MenuItem.js";
import Restaurant from "../models/Restaurant.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
  normalizeStringArray,
  parseNonNegativeNumber,
  parsePositiveInteger,
  requireText,
} from "../utils/validators.js";

const getRestaurantId = (restaurant) => {
  if (!restaurant) {
    return "";
  }

  if (typeof restaurant === "string") {
    return restaurant.trim();
  }

  return String(restaurant._id || restaurant.id || "").trim();
};

const buildMenuPayload = (body) => {
  const price = parseNonNegativeNumber(body.price, "Price", { max: 50000 });
  const discountPrice = parseNonNegativeNumber(body.discountPrice ?? 0, "Discount price", {
    max: 50000,
  });

  if (discountPrice > price) {
    const error = new Error("Discount price cannot exceed price");
    error.statusCode = 400;
    throw error;
  }

  return {
    name: requireText(body.name, "Dish name", { min: 2, max: 120 }),
    description: requireText(body.description, "Description", { min: 10, max: 600 }),
    category: requireText(body.category, "Category", { min: 2, max: 80 }),
    image: requireText(body.image, "Image", { min: 5, max: 5000 }),
    price,
    discountPrice,
    isVeg: typeof body.isVeg === "boolean" ? body.isVeg : false,
    isAvailable: typeof body.isAvailable === "boolean" ? body.isAvailable : true,
    spiceLevel: requireText(body.spiceLevel || "medium", "Spice level", { min: 4, max: 20 }),
    prepTime: parsePositiveInteger(body.prepTime ?? 20, "Preparation time", { min: 1, max: 300 }),
    tags: normalizeStringArray(body.tags),
  };
};

export const getMenuItems = asyncHandler(async (req, res) => {
  const query = {};

  if (req.query.restaurant) {
    query.restaurant = req.query.restaurant;
  }

  if (req.query.available !== "false") {
    query.isAvailable = true;
  }

  const menuItems = await MenuItem.find(query)
    .populate("restaurant", "name slug")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    menuItems,
  });
});

export const createMenuItem = asyncHandler(async (req, res) => {
  const restaurantId = getRestaurantId(req.body.restaurant);

  if (!restaurantId) {
    const error = new Error("Restaurant is required");
    error.statusCode = 400;
    throw error;
  }

  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) {
    const error = new Error("Restaurant not found");
    error.statusCode = 404;
    throw error;
  }

  const menuItem = await MenuItem.create({
    ...buildMenuPayload(req.body),
    restaurant: restaurant._id,
  });

  res.status(201).json({
    success: true,
    menuItem,
  });
});

export const updateMenuItem = asyncHandler(async (req, res) => {
  const menuItem = await MenuItem.findById(req.params.id);

  if (!menuItem) {
    const error = new Error("Menu item not found");
    error.statusCode = 404;
    throw error;
  }

  const updates = { ...req.body };

  if ("restaurant" in updates) {
    const restaurantId = getRestaurantId(updates.restaurant);

    if (!restaurantId) {
      delete updates.restaurant;
    } else {
      const restaurant = await Restaurant.findById(restaurantId);

      if (!restaurant) {
        const error = new Error("Restaurant not found");
        error.statusCode = 404;
        throw error;
      }

      updates.restaurant = restaurant._id;
    }
  }

  Object.assign(menuItem, buildMenuPayload(updates), updates.restaurant ? { restaurant: updates.restaurant } : {});
  await menuItem.save();

  res.json({
    success: true,
    menuItem,
  });
});

export const deleteMenuItem = asyncHandler(async (req, res) => {
  const menuItem = await MenuItem.findById(req.params.id);

  if (!menuItem) {
    const error = new Error("Menu item not found");
    error.statusCode = 404;
    throw error;
  }

  await menuItem.deleteOne();

  res.json({
    success: true,
    message: "Menu item deleted successfully",
  });
});
