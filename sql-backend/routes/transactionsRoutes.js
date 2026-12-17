import express from "express";
import {
  createTransactions,
  deleteTransaction,
  getAllTransactions,
  getMonthlyTransactionSummary,
  getSingleTransaction,
  getTransactionSummary,
  updateTransaction,
} from "../controllers/transactions.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { validateRequestMiddleware } from "../middleware/validateRequest.js";
import {
  idSchema,
  transactionSchema,
} from "../validators/transaction.validator.js";

const router = express.Router();

router.post(
  "/create",
  authMiddleware,
  validateRequestMiddleware(transactionSchema),
  createTransactions,
);
router.get("/", authMiddleware, getAllTransactions);

router.get("/summary", authMiddleware, getTransactionSummary);
router.get("/monthly-summary", authMiddleware, getMonthlyTransactionSummary);

router.get(
  "/:id",
  authMiddleware,
  validateRequestMiddleware(idSchema, "params"),
  getSingleTransaction,
);
router.patch(
  "/update/:id",
  authMiddleware,
  validateRequestMiddleware(idSchema, "params"),
  validateRequestMiddleware(transactionSchema),
  updateTransaction,
);
router.delete(
  "/delete/:id",
  authMiddleware,
  validateRequestMiddleware(idSchema, "params"),
  deleteTransaction,
);

export default router;
