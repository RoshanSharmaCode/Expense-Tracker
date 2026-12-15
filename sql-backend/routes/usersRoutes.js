import express from "express";

import {
  getAllUsers,
  getCurrentUser,
  getUserById,
  loginUser,
  userRegistration,
} from "../controllers/users.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", userRegistration);
router.post("/login", loginUser);

router.get("/me", authMiddleware, getCurrentUser);

router.get("/", getAllUsers);
router.get("/:id", getUserById);

export default router;
