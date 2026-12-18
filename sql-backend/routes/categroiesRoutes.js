import express from "express";
import { fetchAllCategories } from "../controllers/categories.js";

const router = express.Router();

router.get("/", fetchAllCategories);

export default router;
