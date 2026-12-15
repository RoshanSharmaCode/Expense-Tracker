import "dotenv/config";
import express from "express";
import userRouter from "./routes/usersRoutes.js";
import categoriesRoutes from "./routes/categroiesRoutes.js";
import transactionsRouter from "./routes/transactionsRoutes.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Home");
});

app.use("/api/v1/users", userRouter);
app.use("/api/v1/category", categoriesRoutes);
app.use("/api/v1/transactions", transactionsRouter);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
