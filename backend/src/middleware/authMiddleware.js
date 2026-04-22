/**
 * =============================================
 * JWT Authentication Middleware
 * =============================================
 *
 * Protects routes by verifying the JWT token sent in the
 * Authorization header (Bearer <token> format).
 * On success, attaches the decoded user data to req.user.
 * On failure, responds with 401 Unauthorized.
 */

const jwt = require('jsonwebtoken');

/**
 * verifyAuthToken
 * Middleware that extracts and verifies the JWT from the request header.
 * If valid, the decoded payload (id, role) is attached to req.user.
 */
const verifyAuthToken = (req, res, next) => {
  /* ----- Extract the Authorization header ----- */
  const authorizationHeader = req.headers.authorization;

  /* ----- Check if the header exists and starts with 'Bearer ' ----- */
  if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided.'
    });
  }

  /* ----- Extract the token string after 'Bearer ' ----- */
  const tokenString = authorizationHeader.split(' ')[1];

  try {
    /* ----- Verify the token using the JWT secret from env ----- */
    const decodedUserPayload = jwt.verify(tokenString, process.env.JWT_SECRET);

    /* ----- Attach decoded user info (id, role) to the request object ----- */
    req.user = decodedUserPayload;

    /* ----- Proceed to the next middleware or route handler ----- */
    next();
  } catch (tokenError) {
    /* ----- Token is invalid, expired, or tampered with ----- */
    return res.status(401).json({
      success: false,
      message: 'Access denied. Invalid or expired token.'
    });
  }
};

module.exports = verifyAuthToken;
