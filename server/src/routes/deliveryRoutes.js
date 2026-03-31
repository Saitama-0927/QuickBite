import express from "express";
import {
  acceptOrder,
  getAvailableOrders,
  getMyDeliveries,
  updateDeliveryStatus,
} from "../controllers/deliveryController.js";
import { deliveryPersonOnly, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.use(deliveryPersonOnly);

router.get("/available-orders", getAvailableOrders);
router.post("/:id/accept", acceptOrder);
router.get("/my-deliveries", getMyDeliveries);
router.put("/:id/status", updateDeliveryStatus);

export default router;
