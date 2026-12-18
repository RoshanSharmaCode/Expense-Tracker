import con from "../config/db.js";
import AppError from "../utils/AppError.js";

export const createTransactions = async (req, res, next) => {
  let client;
  let transactionStarted = false;

  try {
    const user_id = req.user.id;

    client = await con.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    const transactionResult = await client.query(
      `INSERT INTO transactions (user_id, category_id, title, amount)
        VALUES($1, $2, $3, $4)
        RETURNING id, user_id, category_id, title, amount`,
      [
        user_id,
        req.validatedBody.category_id,
        req.validatedBody.title,
        req.validatedBody.amount,
      ],
    );

    const summaryResult = await client.query(
      `SELECT
      COALESCE(SUM(CASE WHEN c.type = 'income' THEN t.amount ELSE 0 END), 0) AS total_income,
      COALESCE(SUM(CASE WHEN c.type = 'expense' THEN t.amount ELSE 0 END), 0) AS total_expense
      FROM transactions t
      JOIN categories c ON c.id = t.category_id
      WHERE t.user_id = $1`,
      [user_id],
    );

    const income = Number(summaryResult.rows[0].total_income);
    const expense = Number(summaryResult.rows[0].total_expense);
    const balance = income - expense;

    await client.query("COMMIT");
    transactionStarted = false;

    res.status(201).json({
      success: true,
      transaction: transactionResult.rows[0],
      summary: {
        total_income: income,
        total_expense: expense,
        balance,
      },
    });
  } catch (error) {
    if (client && transactionStarted) {
      try {
        await client.query("ROLLBACK");
        transactionStarted = false;
      } catch (rollbackError) {
        console.log("Rollback failed:", rollbackError);
      }
    }

    next(error);
  } finally {
    if (client) {
      client.release();
    }
  }
};

export const getAllTransactions = async (req, res, next) => {
  try {
    const user_id = req.user.id;

    const result = await con.query(
      `SELECT
        t.id,
        t.user_id,
        t.category_id,
        c.name AS category_name,
        c.type AS category_type,
        t.title,
        t.amount,
        t.created_at
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = $1
      ORDER BY t.created_at DESC`,
      [user_id],
    );

    res.status(200).json({
      success: true,
      result: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

export const getSingleTransaction = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const id = req.validatedParams.id;

    const result = await con.query(
      "SELECT t.id, t.user_id, t.category_id, c.name as category_name, t.title, t.amount, t.created_at FROM transactions t JOIN categories c ON t.category_id = c.id WHERE t.id = $1 AND t.user_id = $2",
      [id, user_id],
    );

    if (result.rows.length === 0) {
      return next(new AppError("No transaction found.", 404));
    }

    res.status(200).json({
      success: true,
      result: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

export const updateTransaction = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const id = req.validatedParams.id;

    const result = await con.query(
      "UPDATE transactions SET category_id = $1, title = $2, amount = $3 WHERE id = $4 AND user_id = $5 RETURNING id, user_id, category_id, title, amount, created_at",
      [
        req.validatedBody.category_id,
        req.validatedBody.title,
        req.validatedBody.amount,
        id,
        user_id,
      ],
    );

    if (result.rows.length === 0) {
      return next(new AppError("Transaction not found.", 404));
    }

    res.status(200).json({
      success: true,
      result: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTransaction = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const id = req.validatedParams.id;

    const result = await con.query(
      "DELETE FROM transactions WHERE id = $1 AND user_id = $2 RETURNING id, user_id, category_id, title, amount, created_at",
      [id, user_id],
    );

    if (result.rows.length === 0) {
      return next(new AppError("Transaction not found.", 404));
    }

    res.status(200).json({
      success: true,
      result: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

export const getTransactionSummary = async (req, res, next) => {
  try {
    const user_id = req.user.id;

    const result = await con.query(
      `SELECT
          u.id AS user_id,
          COALESCE(
              SUM(CASE WHEN c.type = 'income' THEN t.amount ELSE 0 END),
              0
          ) AS total_income,
          COALESCE(
              SUM(CASE WHEN c.type = 'expense' THEN t.amount ELSE 0 END),
              0
          ) AS total_expense
      FROM users u
      LEFT JOIN transactions t
          ON u.id = t.user_id
      LEFT JOIN categories c
          ON c.id = t.category_id
      WHERE u.id = $1
      GROUP BY u.id;`,
      [user_id],
    );

    // if (result.rows.length === 0) {
    //   return next(new AppError("User not found.", 404));
    // }

    const total_income = Number(result.rows[0].total_income);
    const total_expense = Number(result.rows[0].total_expense);
    const balance = total_income - total_expense;

    res.status(200).json({
      success: true,
      summary: {
        total_income: total_income,
        total_expense: total_expense,
        balance: balance,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMonthlyTransactionSummary = async (req, res, next) => {
  try {
    const user_id = req.user.id;

    const result = await con.query(
      `
      select DATE_TRUNC('month', t.created_at) AS month,
        COALESCE(SUM(
          case
            when c.type = 'income' then t.amount
            else 0
            end
        ), 0) as total_income,
         COALESCE(SUM(
          case
            when c.type = 'expense' then t.amount
            else 0
            end
        ), 0) as total_expense
        from transactions t join categories c on c.id = t.category_id
        where t.user_id = $1
        group by DATE_TRUNC('month', t.created_at)
        order by month DESC;
      `,
      [user_id],
    );

    const summary = result.rows.map((rows) => {
      const total_income = Number(rows.total_income);
      const total_expense = Number(rows.total_expense);

      return {
        month: rows.month,
        total_income,
        total_expense,
      };
    });

    res.status(200).json({
      success: true,
      monthlySummary: summary,
    });
  } catch (error) {
    next(error);
  }
};
