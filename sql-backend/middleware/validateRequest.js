export const validateRequestMiddleware = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (result.success === false) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        error: result.error.issues,
      });
    }

    req.validatedBody = result.data;
    next();
  };
};
