import express from "express";

import {
  getAllUsers,
  getCurrentUser,
  getUserById,
  loginUser,
  userRegistration,
} from "../controllers/users.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { validateRequestMiddleware } from "../middleware/validateRequest.js";
import {
  idSchema,
  userLoginSchema,
  userRegistrationSchema,
} from "../validators/user.validator.js";

const router = express.Router();

router.post(
  "/register",
  validateRequestMiddleware(userRegistrationSchema),
  userRegistration,
);
router.post("/login", validateRequestMiddleware(userLoginSchema), loginUser);

router.get("/me", authMiddleware, getCurrentUser);

router.get("/", getAllUsers);
router.get("/:id", validateRequestMiddleware(idSchema, "params"), getUserById);

export default router;
