/**
 * =============================================
 * Navbar Component
 * =============================================
 *
 * Displays the app name "TaskManager" on the left.
 * Shows the logged-in user's email and a Logout button on the right.
 * On logout, clears localStorage and redirects to /login.
 */

import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigateTo = useNavigate();

  /* ----- Read the logged-in user's email from localStorage ----- */
  const storedUserData = localStorage.getItem('user');
  const loggedInUserEmail = storedUserData
    ? JSON.parse(storedUserData).email
    : null;

  /**
   * handleLogout
   * Clears all auth data from localStorage and redirects to login.
   */
  const handleLogout = () => {
    /* ----- Remove auth token and user info from storage ----- */
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    /* ----- Mark that logout was successful ----- */
    const logoutSuccess = true;

    /* ----- Redirect to login page ----- */
    if (logoutSuccess) {
      navigateTo('/login');
    }
  };

  return (
    <nav style={navbarStyles.container}>
      {/* ----- App name on the left ----- */}
      <h2 style={navbarStyles.brand}>TaskManager</h2>

      <div style={navbarStyles.rightSection}>
        {/* ----- Show the logged-in user's email if available ----- */}
        {loggedInUserEmail && (
          <span style={navbarStyles.userEmail}>{loggedInUserEmail}</span>
        )}

        {/* ----- Logout button ----- */}
        <button onClick={handleLogout} style={navbarStyles.logoutButton}>
          Logout
        </button>
      </div>
    </nav>
  );
};

/* ----- Inline styles for the Navbar ----- */
const navbarStyles = {
  container: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 24px',
    backgroundColor: '#1a1a2e',
    color: '#ffffff',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)'
  },
  brand: {
    margin: 0,
    fontSize: '1.4rem',
    fontWeight: '700',
    color: '#e94560'
  },
  rightSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },
  userEmail: {
    fontSize: '0.9rem',
    color: '#a0a0b0'
  },
  logoutButton: {
    padding: '8px 18px',
    backgroundColor: '#e94560',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '0.85rem'
  }
};

export default Navbar;
