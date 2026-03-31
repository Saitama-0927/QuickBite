import MenuItem from "../models/MenuItem.js";
import Restaurant from "../models/Restaurant.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
  normalizeStringArray,
  parseNonNegativeNumber,
  requireText,
} from "../utils/validators.js";

const normalizeSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const buildRestaurantPayload = (body) => {
  const cuisine = normalizeStringArray(body.cuisine);

  return {
    name: requireText(body.name, "Restaurant name", { min: 2, max: 80 }),
    slug: normalizeSlug(body.slug || body.name),
    description: requireText(body.description, "Description", { min: 10, max: 600 }),
    image: requireText(body.image, "Image", { min: 5, max: 5000 }),
    cuisine,
    rating: parseNonNegativeNumber(body.rating ?? 4.3, "Rating", { max: 5 }),
    deliveryTime: requireText(body.deliveryTime || "30-40 min", "Delivery time", { min: 3, max: 40 }),
    deliveryFee: parseNonNegativeNumber(body.deliveryFee ?? 49, "Delivery fee", { max: 5000 }),
    minOrder: parseNonNegativeNumber(body.minOrder ?? 199, "Minimum order", { max: 50000 }),
    isActive: typeof body.isActive === "boolean" ? body.isActive : true,
    address: {
      area: requireText(body.address?.area, "Area", { min: 2, max: 80 }),
      city: requireText(body.address?.city, "City", { min: 2, max: 80 }),
      state: requireText(body.address?.state, "State", { min: 2, max: 80 }),
    },
  };
};

export const getRestaurants = asyncHandler(async (req, res) => {
  const keyword = req.query.search?.trim();
  const query = {
    isActive: true,
    ...(keyword && {
      $or: [
        { name: { $regex: keyword, $options: "i" } },
        { cuisine: { $regex: keyword, $options: "i" } },
      ],
    }),
  };

  const restaurants = await Restaurant.find(query).sort({ createdAt: -1 });

  res.json({
    success: true,
    restaurants,
  });
});

export const getRestaurantBySlug = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findOne({
    slug: req.params.slug,
    isActive: true,
  });

  if (!restaurant) {
    const error = new Error("Restaurant not found");
    error.statusCode = 404;
    throw error;
  }

  const menuItems = await MenuItem.find({
    restaurant: restaurant._id,
    isAvailable: true,
  }).sort({ category: 1, createdAt: -1 });

  res.json({
    success: true,
    restaurant,
    menuItems,
  });
});

export const getAdminRestaurants = asyncHandler(async (_req, res) => {
  const restaurants = await Restaurant.find().sort({ createdAt: -1 });
  res.json({ success: true, restaurants });
});

export const createRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.create(buildRestaurantPayload(req.body));

  res.status(201).json({
    success: true,
    restaurant,
  });
});

export const updateRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);

  if (!restaurant) {
    const error = new Error("Restaurant not found");
    error.statusCode = 404;
    throw error;
  }

  Object.assign(restaurant, buildRestaurantPayload(req.body));

  await restaurant.save();

  res.json({
    success: true,
    restaurant,
  });
});

export const deleteRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);

  if (!restaurant) {
    const error = new Error("Restaurant not found");
    error.statusCode = 404;
    throw error;
  }

  await MenuItem.deleteMany({ restaurant: restaurant._id });
  await restaurant.deleteOne();

  res.json({
    success: true,
    message: "Restaurant deleted successfully",
  });
});
