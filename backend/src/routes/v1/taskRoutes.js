/**
 * =============================================
 * Task Routes — /api/v1/tasks
 * =============================================
 *
 * Defines the CRUD endpoints for the tasks entity:
 *   GET    /api/v1/tasks        → Get all tasks       (user/admin)
 *   GET    /api/v1/tasks/:id    → Get single task      (user/admin)
 *   POST   /api/v1/tasks        → Create new task      (user/admin)
 *   PUT    /api/v1/tasks/:id    → Update existing task  (user/admin)
 *   DELETE /api/v1/tasks/:id    → Delete task           (admin only)
 *
 * All routes require JWT authentication (verifyAuthToken).
 * DELETE additionally requires admin role (authorizeRoles).
 */

const express = require('express');
const taskRouter = express.Router();

/* ----- Import authentication and role middleware ----- */
const verifyAuthToken = require('../../middleware/authMiddleware');
const authorizeRoles = require('../../middleware/roleMiddleware');

/* ----- Import controller functions and validation rules ----- */
const {
  createTaskValidationRules,
  getAllTasks,
  getSingleTask,
  createNewTask,
  updateExistingTask,
  deleteTask
} = require('../../controllers/taskController');

/* =============================================
 * GET / — Retrieve all tasks for the authenticated user
 * Auth Required: ✅ Yes
 * Roles: user, admin
 * ============================================= */
taskRouter.get('/', verifyAuthToken, getAllTasks);

/* =============================================
 * GET /:id — Retrieve a single task by its ID
 * Auth Required: ✅ Yes
 * Roles: user, admin
 * ============================================= */
taskRouter.get('/:id', verifyAuthToken, getSingleTask);

/* =============================================
 * POST / — Create a new task
 * Auth Required: ✅ Yes
 * Roles: user, admin
 * Validation: title (via express-validator)
 * ============================================= */
taskRouter.post('/', verifyAuthToken, createTaskValidationRules, createNewTask);

/* =============================================
 * PUT /:id — Update an existing task
 * Auth Required: ✅ Yes
 * Roles: user, admin
 * ============================================= */
taskRouter.put('/:id', verifyAuthToken, updateExistingTask);

/* =============================================
 * DELETE /:id — Delete a task (admin only)
 * Auth Required: ✅ Yes
 * Roles: admin only
 * ============================================= */
taskRouter.delete('/:id', verifyAuthToken, authorizeRoles('admin'), deleteTask);

module.exports = taskRouter;
