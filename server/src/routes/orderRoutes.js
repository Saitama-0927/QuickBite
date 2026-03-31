import express from "express";

import {
  getAllOrders,
  getMyOrders,
  placeCashOnDeliveryOrder,
  updatePaymentStatus,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { adminOnly, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/cod", placeCashOnDeliveryOrder);
router.get("/my-orders", getMyOrders);
router.get("/admin/all", adminOnly, getAllOrders);
router.put("/admin/:id/status", adminOnly, updateOrderStatus);
router.put("/:id/payment", adminOnly, updatePaymentStatus);

export default router;
