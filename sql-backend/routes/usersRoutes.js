import express from "express";

import {
  getCurrentUser,
  loginUser,
  updateUserPassword,
  updateUserProfile,
  userRegistration,
} from "../controllers/users.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { validateRequestMiddleware } from "../middleware/validateRequest.js";
import {
  userLoginSchema,
  userPasswordSchema,
  userProfileSchema,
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

router.post(
  "/profile",
  authMiddleware,
  validateRequestMiddleware(userProfileSchema),
  updateUserProfile,
);

router.post(
  "/password",
  authMiddleware,
  validateRequestMiddleware(userPasswordSchema),
  updateUserPassword,
);

export default router;
