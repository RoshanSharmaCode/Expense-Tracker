import con from "../config/db.js";

export const fetchAllCategories = async (req, res) => {
  try {
    const result = await con.query("SELECT id, name, type FROM categories;");

    res.status(200).json({
      success: true,
      categories: result.rows,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database query failed",
    });
  }
};

export const createCategory = async (req, res) => {
  try {
    const { name, type } = req.body;

    if (!name || !type) {
      return res.status(400).json({
        success: false,
        message: "Must provide both the fields.",
      });
    }

    if (!["expense", "income"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Type must be income or expense.",
      });
    }

    const result = await con.query(
      "INSERT INTO categories (name, type) VALUES($1, $2) RETURNING id, name, type",
      [name, type],
    );

    res.status(201).json({
      success: true,
      result: result.rows[0],
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Database query failed",
    });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const id = req.params.id;
    const { name, type } = req.body;

    if (!name || !type) {
      return res.status(400).json({
        success: false,
        message: "Must provide both the fields.",
      });
    }

    if (!["expense", "income"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Type must be income or expense.",
      });
    }

    const result = await con.query(
      "UPDATE categories SET name=$1, type=$2 WHERE id = $3 RETURNING id, name, type",
      [name, type, id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Category updated.",
      result: result.rows[0],
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Database query failed",
    });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const id = req.params.id;

    const result = await con.query(
      "DELETE FROM categories WHERE id=$1 RETURNING id, name, type",
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Category deleted.",
      result: result.rows[0],
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Database query failed",
    });
  }
};
