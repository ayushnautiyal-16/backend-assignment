/**
 * =============================================
 * ProtectedRoute Component
 * =============================================
 *
 * Guards routes that require authentication.
 * Checks for a saved JWT token in localStorage.
 * If no token is found, redirects the user to /login.
 * If a token exists, renders the child components normally.
 */

import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  /* ----- Read the saved auth token from localStorage ----- */
  const savedAuthToken = localStorage.getItem('token');

  /* ----- Determine if the user is authenticated ----- */
  const isUserAuthenticated = !!savedAuthToken;

  /* ----- Redirect to login if not authenticated ----- */
  if (!isUserAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  /* ----- Render the protected content if authenticated ----- */
  return children;
};

export default ProtectedRoute;
