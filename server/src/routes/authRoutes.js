import express from "express";

import {
  getProfile,
  googleAdminLoginUser,
  googleLoginUser,
  loginUser,
  registerUser,
  updateProfile,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/google", googleLoginUser);
router.post("/google/admin", googleAdminLoginUser);
router.get("/me", protect, getProfile);
router.put("/me", protect, updateProfile);

export default router;
