/**
 * =============================================
 * Role-Based Access Control Middleware
 * =============================================
 *
 * Restricts access to routes based on the user's role.
 * Must be used AFTER authMiddleware (verifyAuthToken),
 * because it reads `req.user.role` set by the auth layer.
 *
 * Two roles exist: 'user' and 'admin'.
 */

/**
 * authorizeRoles
 * Factory function that returns middleware restricting access
 * to only the specified roles.
 *
 * @param  {...string} allowedRoles - One or more roles permitted to access the route
 * @returns {Function} roleCheckMiddleware - Express middleware function
 *
 * Usage:
 *   router.delete('/:id', verifyAuthToken, authorizeRoles('admin'), deleteTask);
 */
const authorizeRoles = (...allowedRoles) => {
  const roleCheckMiddleware = (req, res, next) => {
    /* ----- Get the authenticated user's role from the decoded token ----- */
    const currentUserRole = req.user?.role;

    /* ----- Check if the user's role is in the list of allowed roles ----- */
    const isRolePermitted = allowedRoles.includes(currentUserRole);

    if (!isRolePermitted) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role(s): ${allowedRoles.join(', ')}. Your role: ${currentUserRole}.`
      });
    }

    /* ----- Role is permitted, proceed to the next handler ----- */
    next();
  };

  return roleCheckMiddleware;
};

module.exports = authorizeRoles;
