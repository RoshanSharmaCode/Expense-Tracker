import jwt from "jsonwebtoken";
import con from "../config/db.js";
import AppError from "../utils/AppError.js";

export const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next(new AppError("Not authorization or token missing.", 401));
    }

    const token = authHeader.split(" ")[1];
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    const user = await con.query(
      "SELECT id, name, email FROM users WHERE id=$1",
      [payload.id],
    );

    if (user.rows.length === 0) {
      return next(new AppError("User does not exists.", 401));
    }
    req.user = user.rows[0];

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return next(new AppError("Token has expired.", 401));
    }

    if (error.name === "JsonWebTokenError") {
      return next(new AppError("Invalid token.", 401));
    }

    if (error.name === "NotBeforeError") {
      return next(new AppError("Token is not active yet.", 401));
    }

    return next(error);
  }
};
