import "dotenv/config";
import express from "express";
import cors from "cors";

import userRouter from "./routes/usersRoutes.js";
import categoriesRoutes from "./routes/categroiesRoutes.js";
import transactionsRouter from "./routes/transactionsRoutes.js";
import { errorHandlerMiddleware } from "./middleware/errorHandler.js";

const app = express();
const PORT = process.env.PORT || 3000;

const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Expense Tracker API is running.");
});

app.use("/api/v1/users", userRouter);
app.use("/api/v1/category", categoriesRoutes);
app.use("/api/v1/transactions", transactionsRouter);

app.use(errorHandlerMiddleware);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
