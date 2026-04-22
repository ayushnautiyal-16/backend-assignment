/**
 * =============================================
 * Authentication Routes — /api/v1/auth
 * =============================================
 *
 * Defines the public authentication endpoints:
 *   POST /api/v1/auth/register  → Register a new user
 *   POST /api/v1/auth/login     → Login and receive JWT
 *
 * No authentication required for these routes.
 * Validation middleware runs before each controller function.
 */

const express = require('express');
const authRouter = express.Router();

/* ----- Import controller functions and validation rules ----- */
const {
  registerValidationRules,
  registerNewUser,
  loginValidationRules,
  loginUser
} = require('../../controllers/authController');

/* =============================================
 * POST /register — Register a new user account
 * Auth Required: ❌ No
 * Validation: name, email, password (via express-validator)
 * ============================================= */
authRouter.post('/register', registerValidationRules, registerNewUser);

/* =============================================
 * POST /login — Authenticate and receive JWT token
 * Auth Required: ❌ No
 * Validation: email, password (via express-validator)
 * ============================================= */
authRouter.post('/login', loginValidationRules, loginUser);

module.exports = authRouter;
