/**
 * =============================================
 * Authentication Controller
 * =============================================
 *
 * Handles user registration and login using Prisma ORM.
 * Uses bcryptjs for password hashing and express-validator
 * for input validation. Generates JWT tokens on success.
 *
 * Exports:
 *   - registerValidationRules  (validation middleware array)
 *   - registerNewUser          (POST /api/v1/auth/register)
 *   - loginValidationRules     (validation middleware array)
 *   - loginUser                (POST /api/v1/auth/login)
 */

const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const prismaClient = require('../config/prismaClient');
const generateAuthToken = require('../utils/generateToken');

/* =============================================
 * Validation Rules for Registration
 * ============================================= */

/**
 * registerValidationRules
 * Express-validator middleware array that validates:
 *   - name:     must not be empty, trimmed, max 100 chars
 *   - email:    must be a valid email format, normalized
 *   - password: must be at least 6 characters
 */
const registerValidationRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ max: 100 }).withMessage('Name must be at most 100 characters'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

/* =============================================
 * Validation Rules for Login
 * ============================================= */

/**
 * loginValidationRules
 * Express-validator middleware array that validates:
 *   - email:    must be a valid email format
 *   - password: must not be empty
 */
const loginValidationRules = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required')
];

/* =============================================
 * Register New User
 * ============================================= */

/**
 * registerNewUser
 * POST /api/v1/auth/register
 *
 * Steps:
 *   1. Check for validation errors from express-validator
 *   2. Check if a user with that email already exists (Prisma)
 *   3. Hash the password using bcryptjs
 *   4. Create the new user via Prisma
 *   5. Return 201 with success message
 */
const registerNewUser = async (req, res, next) => {
  try {
    /* ----- Step 1: Check for validation errors ----- */
    const validationErrors = validationResult(req);
    if (!validationErrors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors.array()
      });
    }

    /* ----- Extract validated fields from request body ----- */
    const { name, email, password } = req.body;

    /* ----- Step 2: Check if a user with this email already exists ----- */
    const existingUser = await prismaClient.user.findUnique({
      where: { email: email }
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'A user with this email already exists'
      });
    }

    /* ----- Step 3: Hash the password with bcryptjs (10 salt rounds) ----- */
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    /* ----- Step 4: Create the new user via Prisma ----- */
    const newUser = await prismaClient.user.create({
      data: {
        name: name,
        email: email,
        password: hashedPassword,
        role: 'user'
      }
    });

    /* ----- Step 5: Return success response with 201 Created ----- */
    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      }
    });

  } catch (registrationError) {
    /* ----- Pass unexpected errors to the global error handler ----- */
    next(registrationError);
  }
};

/* =============================================
 * Login User
 * ============================================= */

/**
 * loginUser
 * POST /api/v1/auth/login
 *
 * Steps:
 *   1. Check for validation errors from express-validator
 *   2. Find the user by email via Prisma
 *   3. Compare the provided password with the stored hash
 *   4. If passwords match, generate a JWT auth token
 *   5. Return 200 with the token and user info
 */
const loginUser = async (req, res, next) => {
  try {
    /* ----- Step 1: Check for validation errors ----- */
    const validationErrors = validationResult(req);
    if (!validationErrors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors.array()
      });
    }

    /* ----- Extract validated fields from request body ----- */
    const { email, password } = req.body;

    /* ----- Step 2: Find the existing user by email via Prisma ----- */
    const existingUser = await prismaClient.user.findUnique({
      where: { email: email }
    });

    /* ----- If no user found with that email, return 401 ----- */
    if (!existingUser) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    /* ----- Step 3: Compare provided password with stored hash ----- */
    const isPasswordMatch = await bcrypt.compare(password, existingUser.password);

    /* ----- If passwords don't match, return 401 ----- */
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    /* ----- Step 4: Generate a JWT token for the authenticated user ----- */
    const userId = existingUser.id;
    const userRole = existingUser.role;
    const authToken = generateAuthToken(userId, userRole);

    /* ----- Step 5: Return success response with token and user info ----- */
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      authToken: authToken,
      user: {
        id: userId,
        name: existingUser.name,
        email: existingUser.email,
        role: userRole
      }
    });

  } catch (loginError) {
    /* ----- Pass unexpected errors to the global error handler ----- */
    next(loginError);
  }
};

module.exports = {
  registerValidationRules,
  registerNewUser,
  loginValidationRules,
  loginUser
};
