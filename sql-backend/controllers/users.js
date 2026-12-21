import con from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";

export const userRegistration = async (req, res, next) => {
  try {
    const exists = await con.query("SELECT * from users where email = $1", [
      req.validatedBody.email,
    ]);

    if (exists.rows.length > 0) {
      return next(new AppError("Email already exists.", 409));
    }

    const hashedPassword = await bcrypt.hash(req.validatedBody.password, 10);
    const result = await con.query(
      "INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email, created_at",
      [req.validatedBody.name, req.validatedBody.email, hashedPassword],
    );

    res.status(201).json({
      success: true,
      result: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const exists = await con.query(
      "SELECT id, name, email, password FROM users where email = $1",
      [req.validatedBody.email],
    );

    if (exists.rows.length === 0) {
      return next(new AppError("Invalid email or password.", 401));
    }

    const match = await bcrypt.compare(
      req.validatedBody.password,
      exists.rows[0].password,
    );

    if (!match) {
      return next(new AppError("Invalid email or password.", 401));
    }

    const token = jwt.sign({ id: exists.rows[0].id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN,
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      result: {
        id: exists.rows[0].id,
        name: exists.rows[0].name,
        email: exists.rows[0].email,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (req, res) => {
  const user = req.user;

  res.status(200).json({
    success: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  });
};

export const updateUserProfile = async (req, res, next) => {
  try {
    const { name, email } = req.validatedBody;
    const userId = req.user.id;

    const exists = await con.query(
      "SELECT id FROM users WHERE email = $1 AND id != $2",
      [email, userId],
    );

    if (exists.rows.length > 0) {
      return next(new AppError("Email already exists.", 409));
    }

    const result = await con.query(
      `UPDATE users
       SET name = $1, email = $2
       WHERE id = $3
       RETURNING id, name, email, created_at`,
      [name, email, userId],
    );

    res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserPassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.validatedBody;
    const userId = req.user.id;

    const result = await con.query(
      "SELECT password FROM users WHERE id = $1",
      [userId],
    );

    if (result.rows.length === 0) {
      return next(new AppError("User not found.", 404));
    }

    const match = await bcrypt.compare(
      currentPassword,
      result.rows[0].password,
    );

    if (!match) {
      return next(new AppError("Current password is incorrect.", 401));
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await con.query("UPDATE users SET password = $1 WHERE id = $2", [
      hashedPassword,
      userId,
    ]);

    res.status(200).json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (error) {
    next(error);
  }
};