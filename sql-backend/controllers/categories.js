import con from "../config/db.js";

export const fetchAllCategories = async (req, res, next) => {
  try {
    const result = await con.query(
      "SELECT id, name, type FROM categories ORDER BY name",
    );

    res.status(200).json({
      success: true,
      categories: result.rows,
    });
  } catch (error) {
    next(error);
  }
};
