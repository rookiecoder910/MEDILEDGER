const { body, validationResult } = require('express-validator');

// Validation middleware for user registration
const validateSignup = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain uppercase, lowercase, number, and special character'),
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2-50 characters'),
  body('role')
    .isIn(['patient', 'hospital'])
    .withMessage('Role must be either patient or hospital'),
  
  // Custom validation to check for password match
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Password confirmation does not match password');
      }
      return true;
    })
];

// Validation middleware for document upload
const validateDocumentUpload = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Document title must be between 3-100 characters'),
  body('fileUrl')
    .isURL()
    .withMessage('Please provide a valid file URL'),
];

// Validation middleware for document request
const validateDocumentRequest = [
  body('patientEmail')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid patient email'),
  body('documentType')
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage('Document type must be between 3-50 characters'),
  body('reason')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Reason must be between 10-500 characters'),
];

// Error handling middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

module.exports = {
  validateSignup,
  validateDocumentUpload,
  validateDocumentRequest,
  handleValidationErrors
};