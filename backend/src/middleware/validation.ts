import { body, param, query, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';

// Error handling middleware for validation
export const handleValidationErrors = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
    return;
  }
  next();
};

// Authentication validation rules
export const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  handleValidationErrors
];

export const validateSignup = [
  body('name')
    .isLength({ min: 2, max: 255 })
    .withMessage('Name must be between 2 and 255 characters')
    .trim(),
  body('email')
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('phone')
    .optional()
    .isLength({ min: 10, max: 20 })
    .withMessage('Phone number must be between 10 and 20 characters')
    .matches(/^[\+]?[\d\s\-\(\)]+$/)
    .withMessage('Phone number contains invalid characters'),
  handleValidationErrors
];

// Customer validation rules
export const validateCustomerCreate = [
  body('name')
    .isLength({ min: 2, max: 255 })
    .withMessage('Name must be between 2 and 255 characters')
    .trim(),
  body('email')
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),
  body('phone')
    .optional()
    .isLength({ min: 10, max: 20 })
    .withMessage('Phone number must be between 10 and 20 characters')
    .matches(/^[\+]?[\d\s\-\(\)]+$/)
    .withMessage('Phone number contains invalid characters'),
  handleValidationErrors
];

export const validateCustomerUpdate = [
  body('name')
    .optional()
    .isLength({ min: 2, max: 255 })
    .withMessage('Name must be between 2 and 255 characters')
    .trim(),
  body('phone')
    .optional()
    .isLength({ min: 10, max: 20 })
    .withMessage('Phone number must be between 10 and 20 characters')
    .matches(/^[\+]?[\d\s\-\(\)]+$/)
    .withMessage('Phone number contains invalid characters'),
  handleValidationErrors
];

// Subscription Pack validation rules
export const validateSubscriptionPackCreate = [
  body('name')
    .isLength({ min: 2, max: 255 })
    .withMessage('Name must be between 2 and 255 characters')
    .trim(),
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Description must not exceed 1000 characters')
    .trim(),
  body('sku')
    .isLength({ min: 2, max: 100 })
    .withMessage('SKU must be between 2 and 100 characters')
    .matches(/^[a-z0-9-]+$/)
    .withMessage('SKU must contain only lowercase letters, numbers, and hyphens')
    .trim(),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('validity_months')
    .isInt({ min: 1, max: 12 })
    .withMessage('Validity must be between 1 and 12 months'),
  handleValidationErrors
];

export const validateSubscriptionPackUpdate = [
  body('name')
    .optional()
    .isLength({ min: 2, max: 255 })
    .withMessage('Name must be between 2 and 255 characters')
    .trim(),
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Description must not exceed 1000 characters')
    .trim(),
  body('sku')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('SKU must be between 2 and 100 characters')
    .matches(/^[a-z0-9-]+$/)
    .withMessage('SKU must contain only lowercase letters, numbers, and hyphens')
    .trim(),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('validity_months')
    .optional()
    .isInt({ min: 1, max: 12 })
    .withMessage('Validity must be between 1 and 12 months'),
  handleValidationErrors
];

// Subscription validation rules
export const validateSubscriptionRequest = [
  body('sku')
    .isLength({ min: 2, max: 100 })
    .withMessage('Valid SKU is required')
    .trim(),
  handleValidationErrors
];

// SDK Subscription validation rules (accepts pack_sku)
export const validateSDKSubscriptionRequest = [
  body('pack_sku')
    .isLength({ min: 2, max: 100 })
    .withMessage('Valid pack SKU is required')
    .trim(),
  handleValidationErrors
];

export const validateAssignSubscription = [
  body('pack_id')
    .isInt({ min: 1 })
    .withMessage('Valid pack ID is required'),
  handleValidationErrors
];

// Parameter validation rules
export const validateId = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Valid ID is required'),
  handleValidationErrors
];

export const validateCustomerId = [
  param('customer_id')
    .isInt({ min: 1 })
    .withMessage('Valid customer ID is required'),
  handleValidationErrors
];

export const validatePackId = [
  param('pack_id')
    .isInt({ min: 1 })
    .withMessage('Valid pack ID is required'),
  handleValidationErrors
];

export const validateSubscriptionId = [
  param('subscription_id')
    .isInt({ min: 1 })
    .withMessage('Valid subscription ID is required'),
  handleValidationErrors
];

// Query parameter validation
export const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('search')
    .optional()
    .isLength({ max: 255 })
    .withMessage('Search term must not exceed 255 characters')
    .trim(),
  handleValidationErrors
];

export const validateSubscriptionQuery = [
  query('status')
    .optional({ values: 'falsy' }) // Allow empty strings, null, undefined
    .isIn(['requested', 'approved', 'active', 'inactive', 'expired'])
    .withMessage('Invalid status value'),
  query('sort')
    .optional({ values: 'falsy' })
    .isIn(['asc', 'desc'])
    .withMessage('Sort must be asc or desc'),
  handleValidationErrors
];
