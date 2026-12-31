import ErrorHandler from "./error.js";

export const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const first = result.error.issues[0];
    const field = first.path.join(".");
    const message = field ? `${field}: ${first.message}` : first.message;
    return next(new ErrorHandler(message, 400));
  }
  req.body = result.data;
  next();
};
