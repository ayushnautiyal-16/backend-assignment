/**
 * =============================================
 * App Component — Root Application Router
 * =============================================
 *
 * Sets up all application routes using react-router-dom:
 *   /           → Redirects to /dashboard
 *   /login      → Login page (public)
 *   /register   → Register page (public)
 *   /dashboard  → Dashboard page (protected)
 *   /tasks      → Tasks page (protected)
 *
 * Protected routes are wrapped with ProtectedRoute component
 * which checks for a valid JWT in localStorage.
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

/* ----- Import page components ----- */
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';

/* ----- Import route protection component ----- */
import ProtectedRoute from './components/ProtectedRoute';

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* ----- Root path redirects to dashboard ----- */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* ----- Public routes (no auth required) ----- */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* ----- Protected routes (auth required) ----- */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tasks"
          element={
            <ProtectedRoute>
              <Tasks />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
