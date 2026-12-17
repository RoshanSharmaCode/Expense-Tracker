import express from "express";

import {
  getCurrentUser,
  loginUser,
  userRegistration,
} from "../controllers/users.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { validateRequestMiddleware } from "../middleware/validateRequest.js";
import {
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

export default router;
