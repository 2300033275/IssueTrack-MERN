const { validationResult } = require('express-validator');

/**
 * Evaluates express-validator rules and returns a structured 400 response
 * whenever input validation fails.
 */
const validateRequest = (req, res, next) => {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    const errors = result.array().map((item) => ({
      field: item.path,
      message: item.msg,
    }));

    return res.status(400).json({
      success: false,
      message: errors[0].message || 'Validation failed',
      errors,
    });
  }

  return next();
};

module.exports = { validateRequest };
