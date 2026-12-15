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
import { transactionSchema } from "../validators/transaction.validator.js";

const router = express.Router();

router.post(
  "/create/:id",
  authMiddleware,
  validateRequestMiddleware(transactionSchema),
  createTransactions,
);
router.get("/", authMiddleware, getAllTransactions);

router.get("/summary/:id", authMiddleware, getTransactionSummary);
router.get(
  "/monthly-summary/:id",
  authMiddleware,
  getMonthlyTransactionSummary,
);

router.get("/:id", authMiddleware, getSingleTransaction);
router.patch("/update/:id", authMiddleware, updateTransaction);
router.delete("/delete/:id", authMiddleware, deleteTransaction);

export default router;
