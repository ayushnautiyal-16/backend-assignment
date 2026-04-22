/**
 * =============================================
 * JWT Token Generator Utility
 * =============================================
 *
 * Signs a new JSON Web Token containing the user's id and role.
 * Uses JWT_SECRET and JWT_EXPIRES_IN from environment variables.
 * Called after successful registration or login.
 */

const jwt = require('jsonwebtoken');

/**
 * generateAuthToken
 * Creates a signed JWT for the given user payload.
 *
 * @param {number} userId - The unique ID of the authenticated user
 * @param {string} userRole - The role of the user ('user' or 'admin')
 * @returns {string} signedToken - A signed JWT string
 */
const generateAuthToken = (userId, userRole) => {
  /* ----- Build the token payload with user identity ----- */
  const tokenPayload = {
    id: userId,
    role: userRole
  };

  /* ----- Sign the token using secret and expiration from env ----- */
  const signedToken = jwt.sign(
    tokenPayload,
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );

  return signedToken;
};

module.exports = generateAuthToken;
