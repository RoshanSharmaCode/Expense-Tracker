import "dotenv/config";
import express from "express";
import cors from "cors";

import userRouter from "./routes/usersRoutes.js";
import categoriesRoutes from "./routes/categroiesRoutes.js";
import transactionsRouter from "./routes/transactionsRoutes.js";
import { errorHandlerMiddleware } from "./middleware/errorHandler.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Home");
});

app.use("/api/v1/users", userRouter);
app.use("/api/v1/category", categoriesRoutes);
app.use("/api/v1/transactions", transactionsRouter);

app.use(errorHandlerMiddleware);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
