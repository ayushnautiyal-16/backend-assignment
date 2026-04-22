/**
 * =============================================
 * Global Error Handler Middleware
 * =============================================
 *
 * Centralized error handling for the entire Express application.
 * Catches all errors thrown or passed via next(error) in any route.
 * Returns a consistent JSON error response structure.
 *
 * Must be registered LAST in the middleware chain (after all routes).
 */

/**
 * globalErrorHandler
 * Express error-handling middleware (4 parameters required).
 * Logs the error stack in development and sends a clean JSON response.
 *
 * @param {Error} error - The error object thrown or passed via next()
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function (required for error middleware signature)
 */
const globalErrorHandler = (error, req, res, next) => {
  /* ----- Determine the appropriate HTTP status code ----- */
  const statusCode = error.statusCode || res.statusCode === 200 ? 500 : res.statusCode;

  /* ----- Log the full error stack in development for debugging ----- */
  const isDevEnvironment = process.env.NODE_ENV !== 'production';
  if (isDevEnvironment) {
    console.error('❌ Error:', error.message);
    console.error('Stack:', error.stack);
  }

  /* ----- Send a consistent JSON error response ----- */
  res.status(statusCode).json({
    success: false,
    message: error.message || 'Internal Server Error',
    /* Only include the stack trace in development mode */
    stack: isDevEnvironment ? error.stack : undefined
  });
};

/**
 * notFoundHandler
 * Catches requests to undefined routes and creates a 404 error.
 * Must be registered AFTER all valid routes but BEFORE the global error handler.
 *
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const notFoundHandler = (req, res, next) => {
  const routeNotFoundError = new Error(`Route not found: ${req.originalUrl}`);
  res.status(404);
  next(routeNotFoundError);
};

module.exports = { globalErrorHandler, notFoundHandler };
