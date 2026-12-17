export const errorHandlerMiddleware = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  if (statusCode < 500) {
    console.error(err);
    return res.status(statusCode).json({
      success: false,
      message: err.message,
    });
  } else {
    console.error(err);
    return res.status(statusCode).json({
      success: false,
      message: "Internal Server error.",
    });
  }
};
