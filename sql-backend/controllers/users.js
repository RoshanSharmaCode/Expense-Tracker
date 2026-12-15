import con from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const userRegistration = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    if (password.length <= 6) {
      return res.status(400).json({
        success: false,
        message: "Password length should be greater than 6 charcters.",
      });
    }

    const exists = await con.query("SELECT * from users where email = $1", [
      email,
    ]);

    if (exists.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Email alread exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await con.query(
      "INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email, created_at",
      [name, email, hashedPassword],
    );

    res.status(201).json({
      success: true,
      result: result.rows[0],
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    const exists = await con.query(
      "SELECT id, name, email, password FROM users where email = $1",
      [email],
    );

    if (exists.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const match = await bcrypt.compare(password, exists.rows[0].password);

    if (!match) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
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
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const user = req.user;

    res.status(200).json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Database query failed",
    });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const result = await con.query("select id, name, email from users");

    res.status(200).json({
      success: true,
      result: result.rows,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database query failed",
    });
  }
};

export const getUserById = async (req, res) => {
  try {
    const id = req.params.id;

    const result = await con.query(
      "select id, name, email from users where id = $1",
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      result: result.rows[0],
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
