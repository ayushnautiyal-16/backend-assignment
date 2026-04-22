/**
 * =============================================
 * Login Page Component
 * =============================================
 *
 * Allows existing users to authenticate.
 * Sends POST /auth/login via apiClient.
 * On success, saves authToken and user info to localStorage,
 * then redirects to /dashboard.
 *
 * State:
 *   formInputs    → { userEmail, userPassword }
 *   isSubmitting   → true while the API call is in progress
 *   loginError     → error message from a failed request
 */

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import apiClient from '../services/api';

const Login = () => {
  const navigateTo = useNavigate();

  /* ----- Form input state ----- */
  const [formInputs, setFormInputs] = useState({
    userEmail: '',
    userPassword: ''
  });

  /* ----- UI feedback state ----- */
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState('');

  /**
   * handleInputChange
   * Updates the corresponding field in formInputs state.
   */
  const handleInputChange = (changeEvent) => {
    const { name: fieldName, value: fieldValue } = changeEvent.target;
    setFormInputs((previousInputs) => ({
      ...previousInputs,
      [fieldName]: fieldValue
    }));
  };

  /**
   * handleLoginSubmit
   * Sends the login credentials to the backend.
   * On success: saves token + user to localStorage, redirects to dashboard.
   * On failure: shows the error message from the API.
   */
  const handleLoginSubmit = async (submitEvent) => {
    submitEvent.preventDefault();

    /* ----- Clear previous errors and set loading state ----- */
    setLoginError('');
    setIsSubmitting(true);

    try {
      /* ----- Build the login payload from form inputs ----- */
      const loginPayload = {
        email: formInputs.userEmail,
        password: formInputs.userPassword
      };

      /* ----- Send POST request to login endpoint ----- */
      const loginResponse = await apiClient.post('/auth/login', loginPayload);

      /* ----- Extract the token and user info from the response ----- */
      const authToken = loginResponse.data.authToken;
      const loggedInUser = loginResponse.data.user;

      /* ----- Save auth token to localStorage under key "token" ----- */
      localStorage.setItem('token', authToken);

      /* ----- Save user info to localStorage under key "user" ----- */
      localStorage.setItem('user', JSON.stringify(loggedInUser));

      /* ----- Redirect to the dashboard ----- */
      navigateTo('/dashboard');

    } catch (apiError) {
      /* ----- Extract and display the error message ----- */
      const errorMessage = apiError.response?.data?.message
        || 'Login failed. Please check your credentials.';
      setLoginError(errorMessage);
    } finally {
      /* ----- Always reset the submitting state ----- */
      setIsSubmitting(false);
    }
  };

  return (
    <div style={pageStyles.wrapper}>
      <div style={pageStyles.card}>
        <h1 style={pageStyles.title}>Welcome Back</h1>
        <p style={pageStyles.subtitle}>Sign in to TaskManager</p>

        {/* ----- Error message display ----- */}
        {loginError && (
          <div style={pageStyles.errorBox}>{loginError}</div>
        )}

        {/* ----- Login form ----- */}
        <form onSubmit={handleLoginSubmit}>
          {/* ----- Email field ----- */}
          <div style={pageStyles.fieldGroup}>
            <label style={pageStyles.label}>Email Address</label>
            <input
              type="email"
              name="userEmail"
              value={formInputs.userEmail}
              onChange={handleInputChange}
              placeholder="Enter your email"
              required
              style={pageStyles.input}
            />
          </div>

          {/* ----- Password field ----- */}
          <div style={pageStyles.fieldGroup}>
            <label style={pageStyles.label}>Password</label>
            <input
              type="password"
              name="userPassword"
              value={formInputs.userPassword}
              onChange={handleInputChange}
              placeholder="Enter your password"
              required
              style={pageStyles.input}
            />
          </div>

          {/* ----- Submit button with loading state ----- */}
          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              ...pageStyles.submitButton,
              opacity: isSubmitting ? 0.7 : 1
            }}
          >
            {isSubmitting ? 'Signing In...' : 'Login'}
          </button>
        </form>

        {/* ----- Link to register page ----- */}
        <p style={pageStyles.footerText}>
          Don't have an account?{' '}
          <Link to="/register" style={pageStyles.link}>Register here</Link>
        </p>
      </div>
    </div>
  );
};

/* ----- Page styles ----- */
const pageStyles = {
  wrapper: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#0f0f23',
    padding: '20px'
  },
  card: {
    backgroundColor: '#1a1a2e',
    padding: '40px',
    borderRadius: '12px',
    width: '100%',
    maxWidth: '440px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
  },
  title: {
    margin: '0 0 4px 0',
    color: '#ffffff',
    fontSize: '1.8rem',
    textAlign: 'center'
  },
  subtitle: {
    margin: '0 0 24px 0',
    color: '#a0a0b0',
    fontSize: '0.9rem',
    textAlign: 'center'
  },
  errorBox: {
    backgroundColor: '#ff4d4d20',
    color: '#ff6b6b',
    padding: '10px 14px',
    borderRadius: '6px',
    marginBottom: '16px',
    fontSize: '0.85rem',
    border: '1px solid #ff4d4d40'
  },
  fieldGroup: {
    marginBottom: '18px'
  },
  label: {
    display: 'block',
    marginBottom: '6px',
    color: '#c0c0d0',
    fontSize: '0.85rem',
    fontWeight: '600'
  },
  input: {
    width: '100%',
    padding: '10px 14px',
    backgroundColor: '#16213e',
    color: '#ffffff',
    border: '1px solid #2a2a4a',
    borderRadius: '6px',
    fontSize: '0.95rem',
    outline: 'none',
    boxSizing: 'border-box'
  },
  submitButton: {
    width: '100%',
    padding: '12px',
    backgroundColor: '#e94560',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '1rem',
    fontWeight: '700',
    cursor: 'pointer',
    marginTop: '8px'
  },
  footerText: {
    textAlign: 'center',
    marginTop: '20px',
    color: '#a0a0b0',
    fontSize: '0.85rem'
  },
  link: {
    color: '#e94560',
    textDecoration: 'none',
    fontWeight: '600'
  }
};

export default Login;
