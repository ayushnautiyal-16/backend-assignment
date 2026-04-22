/**
 * =============================================
 * Register Page Component
 * =============================================
 *
 * Allows new users to create an account.
 * Sends POST /auth/register via apiClient.
 * On success, shows a success message and redirects to /login
 * after 2 seconds.
 *
 * State:
 *   formInputs          → { userName, userEmail, userPassword }
 *   isSubmitting         → true while the API call is in progress
 *   registrationError    → error message from a failed request
 *   registrationSuccess  → success message after registration
 */

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import apiClient from '../services/api';

const Register = () => {
  const navigateTo = useNavigate();

  /* ----- Form input state ----- */
  const [formInputs, setFormInputs] = useState({
    userName: '',
    userEmail: '',
    userPassword: ''
  });

  /* ----- UI feedback state ----- */
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registrationError, setRegistrationError] = useState('');
  const [registrationSuccess, setRegistrationSuccess] = useState('');

  /**
   * handleInputChange
   * Updates the corresponding field in formInputs state
   * when the user types into any input field.
   */
  const handleInputChange = (changeEvent) => {
    const { name: fieldName, value: fieldValue } = changeEvent.target;
    setFormInputs((previousInputs) => ({
      ...previousInputs,
      [fieldName]: fieldValue
    }));
  };

  /**
   * handleRegistrationSubmit
   * Sends the registration data to the backend.
   * On success: shows success message, redirects to /login after 2s.
   * On failure: shows error message from the API response.
   */
  const handleRegistrationSubmit = async (submitEvent) => {
    submitEvent.preventDefault();

    /* ----- Clear previous messages and set loading state ----- */
    setRegistrationError('');
    setRegistrationSuccess('');
    setIsSubmitting(true);

    try {
      /* ----- Build the request payload from form inputs ----- */
      const registrationPayload = {
        name: formInputs.userName,
        email: formInputs.userEmail,
        password: formInputs.userPassword
      };

      /* ----- Send POST request to register endpoint ----- */
      const registrationResponse = await apiClient.post('/auth/register', registrationPayload);

      /* ----- Show success message ----- */
      setRegistrationSuccess(registrationResponse.data.message || 'Registration successful! Redirecting to login...');

      /* ----- Redirect to login page after 2 seconds ----- */
      setTimeout(() => {
        navigateTo('/login');
      }, 2000);

    } catch (apiError) {
      /* ----- Extract and display the error message ----- */
      const errorMessage = apiError.response?.data?.message
        || apiError.response?.data?.errors?.[0]?.msg
        || 'Registration failed. Please try again.';
      setRegistrationError(errorMessage);
    } finally {
      /* ----- Always reset the submitting state ----- */
      setIsSubmitting(false);
    }
  };

  return (
    <div style={pageStyles.wrapper}>
      <div style={pageStyles.card}>
        <h1 style={pageStyles.title}>Create Account</h1>
        <p style={pageStyles.subtitle}>Join TaskManager to get started</p>

        {/* ----- Error message display ----- */}
        {registrationError && (
          <div style={pageStyles.errorBox}>{registrationError}</div>
        )}

        {/* ----- Success message display ----- */}
        {registrationSuccess && (
          <div style={pageStyles.successBox}>{registrationSuccess}</div>
        )}

        {/* ----- Registration form ----- */}
        <form onSubmit={handleRegistrationSubmit}>
          {/* ----- Name field ----- */}
          <div style={pageStyles.fieldGroup}>
            <label style={pageStyles.label}>Full Name</label>
            <input
              type="text"
              name="userName"
              value={formInputs.userName}
              onChange={handleInputChange}
              placeholder="Enter your full name"
              required
              style={pageStyles.input}
            />
          </div>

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
              placeholder="Minimum 6 characters"
              required
              minLength={6}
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
            {isSubmitting ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        {/* ----- Link to login page ----- */}
        <p style={pageStyles.footerText}>
          Already have an account?{' '}
          <Link to="/login" style={pageStyles.link}>Login here</Link>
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
  successBox: {
    backgroundColor: '#00c85320',
    color: '#51cf66',
    padding: '10px 14px',
    borderRadius: '6px',
    marginBottom: '16px',
    fontSize: '0.85rem',
    border: '1px solid #00c85340'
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

export default Register;
