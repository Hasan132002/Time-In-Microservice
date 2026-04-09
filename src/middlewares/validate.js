const AppError = require('../utils/AppError');

const validate = (schema) => {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const issues = result.error.issues || result.error.errors || [];
      const messages = issues.map(
        (e) => `${(e.path || []).join('.')}: ${e.message}`
      );
      return next(new AppError(messages.join('; '), 400));
    }
    req.body = result.data;
    next();
  };
};

const validateParams = (schema) => {
  return (req, _res, next) => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      const issues = result.error.issues || result.error.errors || [];
      const messages = issues.map(
        (e) => `${(e.path || []).join('.')}: ${e.message}`
      );
      return next(new AppError(messages.join('; '), 400));
    }
    next();
  };
};

module.exports = { validate, validateParams };
