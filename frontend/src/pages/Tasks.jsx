/**
 * =============================================
 * Tasks Page Component — Full CRUD
 * =============================================
 *
 * Displays all tasks in a table and provides:
 *   - Create: "Add New Task" form above the table
 *   - Edit:   Inline edit form triggered by Edit button
 *   - Delete: Admin-only delete with confirmation
 *
 * All API calls go through apiClient (services/api.js).
 *
 * State:
 *   taskList           → array of all tasks from GET /tasks
 *   isLoading          → true while any fetch is in progress
 *   apiErrorMessage    → general error message for any failed call
 *   newTaskData        → { taskTitle, taskDescription, taskStatus }
 *   taskCreationError  → error from POST /tasks
 *   selectedTask       → task currently being edited (or null)
 *   editTaskData       → { taskTitle, taskDescription, taskStatus }
 *   taskUpdateError    → error from PUT /tasks/:id
 *   taskToDeleteId     → ID of task pending deletion confirmation
 *   taskDeletionError  → error from DELETE /tasks/:id
 *   currentUserRole    → 'user' or 'admin' from localStorage
 */

import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import apiClient from '../services/api';

const Tasks = () => {
  /* =============================================
   * State Declarations
   * ============================================= */

  /* ----- Task list and loading state ----- */
  const [taskList, setTaskList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiErrorMessage, setApiErrorMessage] = useState('');

  /* ----- Create task state ----- */
  const [newTaskData, setNewTaskData] = useState({
    taskTitle: '',
    taskDescription: '',
    taskStatus: 'pending'
  });
  const [taskCreationError, setTaskCreationError] = useState('');

  /* ----- Edit task state ----- */
  const [selectedTask, setSelectedTask] = useState(null);
  const [editTaskData, setEditTaskData] = useState({
    taskTitle: '',
    taskDescription: '',
    taskStatus: ''
  });
  const [taskUpdateError, setTaskUpdateError] = useState('');

  /* ----- Delete task state ----- */
  const [taskToDeleteId, setTaskToDeleteId] = useState(null);
  const [taskDeletionError, setTaskDeletionError] = useState('');

  /* ----- Read the current user's role from localStorage ----- */
  const storedUserData = localStorage.getItem('user');
  const loggedInUser = storedUserData ? JSON.parse(storedUserData) : null;
  const currentUserRole = loggedInUser?.role || 'user';

  /* =============================================
   * Fetch All Tasks
   * ============================================= */

  /**
   * fetchAllTasks
   * Calls GET /tasks and stores the result in taskList.
   */
  const fetchAllTasks = async () => {
    setIsLoading(true);
    setApiErrorMessage('');

    try {
      const tasksResponse = await apiClient.get('/tasks');
      const fetchedTasks = tasksResponse.data.tasks || [];
      setTaskList(fetchedTasks);
    } catch (fetchError) {
      const errorMessage = fetchError.response?.data?.message
        || 'Failed to fetch tasks.';
      setApiErrorMessage(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  /* ----- Fetch tasks on component mount ----- */
  useEffect(() => {
    fetchAllTasks();
  }, []);

  /* =============================================
   * Create Task Handlers
   * ============================================= */

  /**
   * handleNewTaskInputChange
   * Updates the newTaskData state when form fields change.
   */
  const handleNewTaskInputChange = (changeEvent) => {
    const { name: fieldName, value: fieldValue } = changeEvent.target;
    setNewTaskData((previousData) => ({
      ...previousData,
      [fieldName]: fieldValue
    }));
  };

  /**
   * handleCreateTask
   * Sends POST /tasks with the new task data.
   * On success, refreshes the task list and clears the form.
   */
  const handleCreateTask = async (submitEvent) => {
    submitEvent.preventDefault();
    setTaskCreationError('');

    try {
      /* ----- Build the payload from newTaskData ----- */
      const createPayload = {
        title: newTaskData.taskTitle,
        description: newTaskData.taskDescription,
        status: newTaskData.taskStatus
      };

      /* ----- Send POST request to create a new task ----- */
      await apiClient.post('/tasks', createPayload);

      /* ----- Refresh the task list after creation ----- */
      await fetchAllTasks();

      /* ----- Clear the create form ----- */
      setNewTaskData({
        taskTitle: '',
        taskDescription: '',
        taskStatus: 'pending'
      });

    } catch (creationError) {
      const errorMessage = creationError.response?.data?.message
        || creationError.response?.data?.errors?.[0]?.msg
        || 'Failed to create task.';
      setTaskCreationError(errorMessage);
    }
  };

  /* =============================================
   * Edit Task Handlers
   * ============================================= */

  /**
   * handleEditButtonClick
   * Sets the selectedTask and populates editTaskData with current values.
   */
  const handleEditButtonClick = (taskToEdit) => {
    setSelectedTask(taskToEdit);
    setEditTaskData({
      taskTitle: taskToEdit.title,
      taskDescription: taskToEdit.description || '',
      taskStatus: taskToEdit.status
    });
    setTaskUpdateError('');
  };

  /**
   * handleEditTaskInputChange
   * Updates the editTaskData state when edit form fields change.
   */
  const handleEditTaskInputChange = (changeEvent) => {
    const { name: fieldName, value: fieldValue } = changeEvent.target;
    setEditTaskData((previousData) => ({
      ...previousData,
      [fieldName]: fieldValue
    }));
  };

  /**
   * handleUpdateTask
   * Sends PUT /tasks/:id with the edited data.
   * On success, refreshes the task list and closes the edit form.
   */
  const handleUpdateTask = async (submitEvent) => {
    submitEvent.preventDefault();
    setTaskUpdateError('');

    try {
      /* ----- Build the update payload from editTaskData ----- */
      const updatePayload = {
        title: editTaskData.taskTitle,
        description: editTaskData.taskDescription,
        status: editTaskData.taskStatus
      };

      /* ----- Send PUT request to update the task ----- */
      await apiClient.put(`/tasks/${selectedTask.id}`, updatePayload);

      /* ----- Refresh the task list after update ----- */
      await fetchAllTasks();

      /* ----- Close the edit form by clearing selectedTask ----- */
      setSelectedTask(null);

    } catch (updateError) {
      const errorMessage = updateError.response?.data?.message
        || 'Failed to update task.';
      setTaskUpdateError(errorMessage);
    }
  };

  /**
   * handleCancelEdit
   * Closes the edit form without saving changes.
   */
  const handleCancelEdit = () => {
    setSelectedTask(null);
    setTaskUpdateError('');
  };

  /* =============================================
   * Delete Task Handlers
   * ============================================= */

  /**
   * handleDeleteButtonClick
   * Shows the delete confirmation by setting taskToDeleteId.
   */
  const handleDeleteButtonClick = (taskId) => {
    setTaskToDeleteId(taskId);
    setTaskDeletionError('');
  };

  /**
   * handleConfirmDelete
   * Sends DELETE /tasks/:id after user confirms.
   * On success, refreshes the task list.
   */
  const handleConfirmDelete = async () => {
    setTaskDeletionError('');

    try {
      /* ----- Send DELETE request for the selected task ----- */
      await apiClient.delete(`/tasks/${taskToDeleteId}`);

      /* ----- Refresh the task list after deletion ----- */
      await fetchAllTasks();

      /* ----- Clear the deletion confirmation ----- */
      setTaskToDeleteId(null);

    } catch (deletionError) {
      const errorMessage = deletionError.response?.data?.message
        || 'Failed to delete task.';
      setTaskDeletionError(errorMessage);
    }
  };

  /**
   * handleCancelDelete
   * Cancels the delete confirmation dialog.
   */
  const handleCancelDelete = () => {
    setTaskToDeleteId(null);
    setTaskDeletionError('');
  };

  /**
   * formatCreatedDate
   * Formats the created_at timestamp into a readable date string.
   */
  const formatCreatedDate = (dateString) => {
    if (!dateString) return '—';
    const dateObject = new Date(dateString);
    return dateObject.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  /**
   * getStatusBadgeStyle
   * Returns a style object with color based on the task status.
   */
  const getStatusBadgeStyle = (taskStatus) => {
    const statusColorMap = {
      pending: { backgroundColor: '#ffa94d30', color: '#ffa94d' },
      'in-progress': { backgroundColor: '#4dabf730', color: '#4dabf7' },
      completed: { backgroundColor: '#51cf6630', color: '#51cf66' }
    };
    return statusColorMap[taskStatus] || { backgroundColor: '#a0a0b030', color: '#a0a0b0' };
  };

  /* =============================================
   * Render
   * ============================================= */
  return (
    <div style={pageStyles.pageContainer}>
      {/* ----- Navigation bar ----- */}
      <Navbar />

      <div style={pageStyles.contentArea}>
        <h1 style={pageStyles.pageTitle}>Task Management</h1>

        {/* ----- General API error message ----- */}
        {apiErrorMessage && (
          <div style={pageStyles.errorBox}>{apiErrorMessage}</div>
        )}

        {/* =============================================
         * Create New Task Form
         * ============================================= */}
        <div style={pageStyles.formCard}>
          <h2 style={pageStyles.formHeading}>Add New Task</h2>

          {/* ----- Task creation error ----- */}
          {taskCreationError && (
            <div style={pageStyles.errorBox}>{taskCreationError}</div>
          )}

          <form onSubmit={handleCreateTask} style={pageStyles.inlineForm}>
            {/* ----- Title input ----- */}
            <input
              type="text"
              name="taskTitle"
              value={newTaskData.taskTitle}
              onChange={handleNewTaskInputChange}
              placeholder="Task title"
              required
              style={pageStyles.input}
            />

            {/* ----- Description input ----- */}
            <input
              type="text"
              name="taskDescription"
              value={newTaskData.taskDescription}
              onChange={handleNewTaskInputChange}
              placeholder="Description (optional)"
              style={pageStyles.input}
            />

            {/* ----- Status dropdown ----- */}
            <select
              name="taskStatus"
              value={newTaskData.taskStatus}
              onChange={handleNewTaskInputChange}
              style={pageStyles.select}
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>

            {/* ----- Submit button ----- */}
            <button type="submit" style={pageStyles.addButton}>
              Add Task
            </button>
          </form>
        </div>

        {/* =============================================
         * Edit Task Modal/Form (shown when selectedTask is set)
         * ============================================= */}
        {selectedTask && (
          <div style={pageStyles.modalOverlay}>
            <div style={pageStyles.modalContent}>
              <h2 style={pageStyles.formHeading}>Edit Task</h2>

              {/* ----- Task update error ----- */}
              {taskUpdateError && (
                <div style={pageStyles.errorBox}>{taskUpdateError}</div>
              )}

              <form onSubmit={handleUpdateTask}>
                {/* ----- Title input ----- */}
                <div style={pageStyles.fieldGroup}>
                  <label style={pageStyles.label}>Title</label>
                  <input
                    type="text"
                    name="taskTitle"
                    value={editTaskData.taskTitle}
                    onChange={handleEditTaskInputChange}
                    required
                    style={pageStyles.input}
                  />
                </div>

                {/* ----- Description input ----- */}
                <div style={pageStyles.fieldGroup}>
                  <label style={pageStyles.label}>Description</label>
                  <input
                    type="text"
                    name="taskDescription"
                    value={editTaskData.taskDescription}
                    onChange={handleEditTaskInputChange}
                    style={pageStyles.input}
                  />
                </div>

                {/* ----- Status dropdown ----- */}
                <div style={pageStyles.fieldGroup}>
                  <label style={pageStyles.label}>Status</label>
                  <select
                    name="taskStatus"
                    value={editTaskData.taskStatus}
                    onChange={handleEditTaskInputChange}
                    style={pageStyles.select}
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                {/* ----- Action buttons ----- */}
                <div style={pageStyles.modalActions}>
                  <button type="submit" style={pageStyles.saveButton}>
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    style={pageStyles.cancelButton}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* =============================================
         * Delete Confirmation Dialog
         * ============================================= */}
        {taskToDeleteId && (
          <div style={pageStyles.modalOverlay}>
            <div style={pageStyles.modalContent}>
              <h2 style={pageStyles.formHeading}>Confirm Deletion</h2>
              <p style={pageStyles.confirmText}>
                Are you sure you want to delete this task? This action cannot be undone.
              </p>

              {/* ----- Task deletion error ----- */}
              {taskDeletionError && (
                <div style={pageStyles.errorBox}>{taskDeletionError}</div>
              )}

              <div style={pageStyles.modalActions}>
                <button
                  onClick={handleConfirmDelete}
                  style={pageStyles.deleteConfirmButton}
                >
                  Yes, Delete
                </button>
                <button
                  onClick={handleCancelDelete}
                  style={pageStyles.cancelButton}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =============================================
         * Tasks Table
         * ============================================= */}
        {isLoading ? (
          <div style={pageStyles.loadingContainer}>
            <div style={pageStyles.spinner}></div>
            <p style={pageStyles.loadingText}>Loading tasks...</p>
          </div>
        ) : taskList.length === 0 ? (
          <div style={pageStyles.emptyState}>
            <p>No tasks found. Create your first task above!</p>
          </div>
        ) : (
          <div style={pageStyles.tableWrapper}>
            <table style={pageStyles.table}>
              <thead>
                <tr>
                  <th style={pageStyles.tableHeader}>Title</th>
                  <th style={pageStyles.tableHeader}>Description</th>
                  <th style={pageStyles.tableHeader}>Status</th>
                  <th style={pageStyles.tableHeader}>Created At</th>
                  <th style={pageStyles.tableHeader}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {taskList.map((taskItem) => (
                  <tr key={taskItem.id} style={pageStyles.tableRow}>
                    {/* ----- Title column ----- */}
                    <td style={pageStyles.tableCell}>{taskItem.title}</td>

                    {/* ----- Description column ----- */}
                    <td style={pageStyles.tableCell}>
                      {taskItem.description || '—'}
                    </td>

                    {/* ----- Status column with colored badge ----- */}
                    <td style={pageStyles.tableCell}>
                      <span
                        style={{
                          ...pageStyles.statusBadge,
                          ...getStatusBadgeStyle(taskItem.status)
                        }}
                      >
                        {taskItem.status}
                      </span>
                    </td>

                    {/* ----- Created At column ----- */}
                    <td style={pageStyles.tableCell}>
                      {formatCreatedDate(taskItem.createdAt)}
                    </td>

                    {/* ----- Actions column: Edit and Delete buttons ----- */}
                    <td style={pageStyles.tableCell}>
                      <div style={pageStyles.actionButtons}>
                        {/* ----- Edit button (available to all) ----- */}
                        <button
                          onClick={() => handleEditButtonClick(taskItem)}
                          style={pageStyles.editButton}
                        >
                          Edit
                        </button>

                        {/* ----- Delete button (admin only) ----- */}
                        {currentUserRole === 'admin' && (
                          <button
                            onClick={() => handleDeleteButtonClick(taskItem.id)}
                            style={pageStyles.deleteButton}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

/* =============================================
 * Page Styles
 * ============================================= */
const pageStyles = {
  pageContainer: {
    minHeight: '100vh',
    backgroundColor: '#0f0f23'
  },
  contentArea: {
    maxWidth: '1100px',
    margin: '0 auto',
    padding: '32px 24px'
  },
  pageTitle: {
    color: '#ffffff',
    fontSize: '1.8rem',
    marginBottom: '24px'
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

  /* ----- Create task form ----- */
  formCard: {
    backgroundColor: '#1a1a2e',
    padding: '24px',
    borderRadius: '10px',
    marginBottom: '28px',
    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)'
  },
  formHeading: {
    color: '#ffffff',
    fontSize: '1.2rem',
    margin: '0 0 16px 0'
  },
  inlineForm: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
    alignItems: 'flex-end'
  },
  input: {
    flex: '1 1 200px',
    padding: '10px 14px',
    backgroundColor: '#16213e',
    color: '#ffffff',
    border: '1px solid #2a2a4a',
    borderRadius: '6px',
    fontSize: '0.9rem',
    outline: 'none',
    boxSizing: 'border-box',
    width: '100%'
  },
  select: {
    flex: '0 1 160px',
    padding: '10px 14px',
    backgroundColor: '#16213e',
    color: '#ffffff',
    border: '1px solid #2a2a4a',
    borderRadius: '6px',
    fontSize: '0.9rem',
    outline: 'none',
    boxSizing: 'border-box',
    width: '100%'
  },
  addButton: {
    padding: '10px 24px',
    backgroundColor: '#51cf66',
    color: '#0f0f23',
    border: 'none',
    borderRadius: '6px',
    fontWeight: '700',
    fontSize: '0.9rem',
    cursor: 'pointer',
    whiteSpace: 'nowrap'
  },
  fieldGroup: {
    marginBottom: '14px'
  },
  label: {
    display: 'block',
    marginBottom: '6px',
    color: '#c0c0d0',
    fontSize: '0.85rem',
    fontWeight: '600'
  },

  /* ----- Modal overlay and content ----- */
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000
  },
  modalContent: {
    backgroundColor: '#1a1a2e',
    padding: '32px',
    borderRadius: '12px',
    width: '100%',
    maxWidth: '480px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)'
  },
  modalActions: {
    display: 'flex',
    gap: '12px',
    marginTop: '20px'
  },
  confirmText: {
    color: '#c0c0d0',
    fontSize: '0.95rem',
    marginBottom: '8px'
  },
  saveButton: {
    flex: 1,
    padding: '10px 20px',
    backgroundColor: '#4dabf7',
    color: '#0f0f23',
    border: 'none',
    borderRadius: '6px',
    fontWeight: '700',
    fontSize: '0.9rem',
    cursor: 'pointer'
  },
  cancelButton: {
    flex: 1,
    padding: '10px 20px',
    backgroundColor: '#2a2a4a',
    color: '#c0c0d0',
    border: '1px solid #3a3a5a',
    borderRadius: '6px',
    fontWeight: '600',
    fontSize: '0.9rem',
    cursor: 'pointer'
  },
  deleteConfirmButton: {
    flex: 1,
    padding: '10px 20px',
    backgroundColor: '#e94560',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    fontWeight: '700',
    fontSize: '0.9rem',
    cursor: 'pointer'
  },

  /* ----- Table styles ----- */
  tableWrapper: {
    overflowX: 'auto',
    borderRadius: '10px',
    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    backgroundColor: '#1a1a2e'
  },
  tableHeader: {
    padding: '14px 16px',
    textAlign: 'left',
    color: '#a0a0b0',
    fontSize: '0.8rem',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    borderBottom: '1px solid #2a2a4a',
    backgroundColor: '#16213e'
  },
  tableRow: {
    borderBottom: '1px solid #2a2a4a'
  },
  tableCell: {
    padding: '14px 16px',
    color: '#e0e0e8',
    fontSize: '0.9rem',
    verticalAlign: 'middle'
  },
  statusBadge: {
    display: 'inline-block',
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '0.8rem',
    fontWeight: '600',
    textTransform: 'capitalize'
  },
  actionButtons: {
    display: 'flex',
    gap: '8px'
  },
  editButton: {
    padding: '6px 14px',
    backgroundColor: '#4dabf730',
    color: '#4dabf7',
    border: '1px solid #4dabf750',
    borderRadius: '4px',
    fontSize: '0.8rem',
    fontWeight: '600',
    cursor: 'pointer'
  },
  deleteButton: {
    padding: '6px 14px',
    backgroundColor: '#e9456030',
    color: '#e94560',
    border: '1px solid #e9456050',
    borderRadius: '4px',
    fontSize: '0.8rem',
    fontWeight: '600',
    cursor: 'pointer'
  },

  /* ----- Loading and empty state ----- */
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
  emptyState: {
    textAlign: 'center',
    padding: '60px 20px',
    color: '#a0a0b0',
    fontSize: '1rem',
    backgroundColor: '#1a1a2e',
    borderRadius: '10px'
  }
};

export default Tasks;
