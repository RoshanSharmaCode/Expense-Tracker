export const validateRequestMiddleware = (schema, source = "body") => {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (result.success === false) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        error: result.error.issues,
      });
    }

    req[`validated${source.charAt(0).toUpperCase() + source.slice(1)}`] =
      result.data;
    next();
  };
};
