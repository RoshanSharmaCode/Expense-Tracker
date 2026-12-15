import express from "express";
import {
  createCategory,
  deleteCategory,
  fetchAllCategories,
  updateCategory,
} from "../controllers/categories.js";

const router = express.Router();

router.get("/", fetchAllCategories);
router.post("/create", createCategory);
router.patch("/update/:id", updateCategory);
router.delete("/delete/:id", deleteCategory);

export default router;
