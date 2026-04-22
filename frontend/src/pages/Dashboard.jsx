/**
 * =============================================
 * Dashboard Page Component
 * =============================================
 *
 * Displays a summary of the user's tasks.
 * On mount, fetches all tasks via GET /tasks and calculates:
 *   - totalTaskCount
 *   - pendingTaskCount
 *   - completedTaskCount
 *
 * Shows a welcome message with the logged-in user's name
 * and three summary cards.
 *
 * State:
 *   taskList        → array of tasks from the API
 *   isLoading       → true while fetching data
 *   dashboardError  → error message if fetch fails
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import apiClient from '../services/api';

const Dashboard = () => {
  /* ----- Task data state ----- */
  const [taskList, setTaskList] = useState([]);

  /* ----- UI feedback state ----- */
  const [isLoading, setIsLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState('');

  /* ----- Read the logged-in user from localStorage ----- */
  const storedUserData = localStorage.getItem('user');
  const loggedInUser = storedUserData ? JSON.parse(storedUserData) : null;

  /**
   * fetchTaskSummary
   * Fetches all tasks for the current user from the API.
   * Stores the result in taskList state for summary calculations.
   */
  const fetchTaskSummary = async () => {
    setIsLoading(true);
    setDashboardError('');

    try {
      /* ----- Call GET /tasks via apiClient ----- */
      const tasksResponse = await apiClient.get('/tasks');

      /* ----- Store the task list from the response ----- */
      const fetchedTaskList = tasksResponse.data.tasks || [];
      setTaskList(fetchedTaskList);

    } catch (fetchError) {
      /* ----- Store the error message for display ----- */
      const errorMessage = fetchError.response?.data?.message
        || 'Failed to load dashboard data.';
      setDashboardError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  /* ----- Fetch task summary on component mount ----- */
  useEffect(() => {
    fetchTaskSummary();
  }, []);

  /* ----- Calculate summary counts from taskList ----- */
  const totalTaskCount = taskList.length;
  const pendingTaskCount = taskList.filter(
    (task) => task.status === 'pending'
  ).length;
  const completedTaskCount = taskList.filter(
    (task) => task.status === 'completed'
  ).length;

  return (
    <div style={pageStyles.pageContainer}>
      {/* ----- Navigation bar ----- */}
      <Navbar />

      <div style={pageStyles.contentArea}>
        {/* ----- Welcome message with user's name ----- */}
        <h1 style={pageStyles.welcomeHeading}>
          Welcome back, {loggedInUser?.name || 'User'}! 👋
        </h1>
        <p style={pageStyles.welcomeSubtext}>
          Here's a quick overview of your tasks
        </p>

        {/* ----- Error message display ----- */}
        {dashboardError && (
          <div style={pageStyles.errorBox}>{dashboardError}</div>
        )}

        {/* ----- Loading spinner ----- */}
        {isLoading ? (
          <div style={pageStyles.loadingContainer}>
            <div style={pageStyles.spinner}></div>
            <p style={pageStyles.loadingText}>Loading dashboard...</p>
          </div>
        ) : (
          <>
            {/* ----- Summary cards grid ----- */}
            <div style={pageStyles.cardsGrid}>
              {/* ----- Total Tasks Card ----- */}
              <div style={{ ...pageStyles.summaryCard, borderTop: '4px solid #4dabf7' }}>
                <h3 style={pageStyles.cardLabel}>Total Tasks</h3>
                <p style={pageStyles.cardCount}>{totalTaskCount}</p>
              </div>

              {/* ----- Pending Tasks Card ----- */}
              <div style={{ ...pageStyles.summaryCard, borderTop: '4px solid #ffa94d' }}>
                <h3 style={pageStyles.cardLabel}>Pending Tasks</h3>
                <p style={pageStyles.cardCount}>{pendingTaskCount}</p>
              </div>

              {/* ----- Completed Tasks Card ----- */}
              <div style={{ ...pageStyles.summaryCard, borderTop: '4px solid #51cf66' }}>
                <h3 style={pageStyles.cardLabel}>Completed Tasks</h3>
                <p style={pageStyles.cardCount}>{completedTaskCount}</p>
              </div>
            </div>

            {/* ----- Manage Tasks button ----- */}
            <div style={pageStyles.actionArea}>
              <Link to="/tasks" style={pageStyles.manageButton}>
                Manage Tasks →
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/* ----- Page styles ----- */
const pageStyles = {
  pageContainer: {
    minHeight: '100vh',
    backgroundColor: '#0f0f23'
  },
  contentArea: {
    maxWidth: '900px',
    margin: '0 auto',
    padding: '40px 24px'
  },
  welcomeHeading: {
    color: '#ffffff',
    fontSize: '1.8rem',
    marginBottom: '4px'
  },
  welcomeSubtext: {
    color: '#a0a0b0',
    fontSize: '0.95rem',
    marginBottom: '32px'
  },
  errorBox: {
    backgroundColor: '#ff4d4d20',
    color: '#ff6b6b',
    padding: '10px 14px',
    borderRadius: '6px',
    marginBottom: '20px',
    fontSize: '0.85rem',
    border: '1px solid #ff4d4d40'
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginTop: '60px'
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #2a2a4a',
    borderTop: '4px solid #e94560',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite'
  },
  loadingText: {
    color: '#a0a0b0',
    marginTop: '12px',
    fontSize: '0.9rem'
  },
  cardsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '20px',
    marginBottom: '32px'
  },
  summaryCard: {
    backgroundColor: '#1a1a2e',
    padding: '28px 24px',
    borderRadius: '10px',
    textAlign: 'center',
    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)'
  },
  cardLabel: {
    color: '#a0a0b0',
    fontSize: '0.9rem',
    margin: '0 0 8px 0',
    fontWeight: '500'
  },
  cardCount: {
    color: '#ffffff',
    fontSize: '2.4rem',
    margin: 0,
    fontWeight: '700'
  },
  actionArea: {
    textAlign: 'center'
  },
  manageButton: {
    display: 'inline-block',
    padding: '12px 32px',
    backgroundColor: '#e94560',
    color: '#ffffff',
    borderRadius: '8px',
    textDecoration: 'none',
    fontWeight: '700',
    fontSize: '1rem',
    transition: 'background-color 0.2s'
  }
};

export default Dashboard;
