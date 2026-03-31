import express from "express";

import {
  createRestaurant,
  deleteRestaurant,
  getAdminRestaurants,
  getRestaurantBySlug,
  getRestaurants,
  updateRestaurant,
} from "../controllers/restaurantController.js";
import { adminOnly, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getRestaurants);
router.get("/admin/list", protect, adminOnly, getAdminRestaurants);
router.get("/:slug", getRestaurantBySlug);
router.post("/", protect, adminOnly, createRestaurant);
router.put("/:id", protect, adminOnly, updateRestaurant);
router.delete("/:id", protect, adminOnly, deleteRestaurant);

export default router;
