/**
 * =============================================
 * Task Controller — CRUD Operations (Prisma)
 * =============================================
 *
 * Handles all CRUD operations for the tasks entity using Prisma ORM.
 * All routes are protected by authMiddleware (verifyAuthToken),
 * and DELETE is restricted to admin role only.
 *
 * Prisma model (Task):
 *   id          Int       @id @default(autoincrement())
 *   title       String
 *   description String?
 *   status      String    @default("pending")
 *   createdAt   DateTime  @default(now())
 *   userId      Int
 *   user        User      @relation(...)
 *
 * Exports:
 *   - createTaskValidationRules  (validation middleware array)
 *   - getAllTasks                 (GET    /api/v1/tasks)
 *   - getSingleTask              (GET    /api/v1/tasks/:id)
 *   - createNewTask              (POST   /api/v1/tasks)
 *   - updateExistingTask         (PUT    /api/v1/tasks/:id)
 *   - deleteTask                 (DELETE /api/v1/tasks/:id)
 */

const { body, validationResult } = require('express-validator');
const prismaClient = require('../config/prismaClient');

/* =============================================
 * Validation Rules for Creating a Task
 * ============================================= */

/**
 * createTaskValidationRules
 * Express-validator middleware array that validates:
 *   - title: must not be empty, trimmed, max 200 chars
 */
const createTaskValidationRules = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ max: 200 }).withMessage('Title must be at most 200 characters')
];

/* =============================================
 * Get All Tasks
 * ============================================= */

/**
 * getAllTasks
 * GET /api/v1/tasks
 *
 * Fetches all tasks belonging to the authenticated user.
 * Admin users can see all tasks across all users.
 * Regular users only see their own tasks.
 */
const getAllTasks = async (req, res, next) => {
  try {
    /* ----- Get the authenticated user's id and role from the JWT payload ----- */
    const currentUserId = req.user.id;
    const currentUserRole = req.user.role;

    let taskList;

    /* ----- Admin users can see all tasks; regular users see only their own ----- */
    if (currentUserRole === 'admin') {
      taskList = await prismaClient.task.findMany({
        include: {
          user: {
            select: { name: true, email: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      });
    } else {
      taskList = await prismaClient.task.findMany({
        where: { userId: currentUserId },
        orderBy: { createdAt: 'desc' }
      });
    }

    /* ----- Return the list of tasks ----- */
    return res.status(200).json({
      success: true,
      count: taskList.length,
      tasks: taskList
    });

  } catch (fetchError) {
    /* ----- Pass unexpected errors to the global error handler ----- */
    next(fetchError);
  }
};

/* =============================================
 * Get Single Task
 * ============================================= */

/**
 * getSingleTask
 * GET /api/v1/tasks/:id
 *
 * Fetches a single task by its ID using Prisma.
 * Regular users can only access their own tasks.
 * Admin users can access any task.
 */
const getSingleTask = async (req, res, next) => {
  try {
    /* ----- Extract the task ID from the route parameter ----- */
    const taskId = parseInt(req.params.id);
    const currentUserId = req.user.id;
    const currentUserRole = req.user.role;

    /* ----- Query Prisma for the specific task ----- */
    const singleTask = await prismaClient.task.findUnique({
      where: { id: taskId }
    });

    /* ----- If no task found, return 404 ----- */
    const taskNotFound = !singleTask;
    if (taskNotFound) {
      return res.status(404).json({
        success: false,
        message: `Task with ID ${taskId} not found`
      });
    }

    /* ----- Regular users can only view their own tasks ----- */
    if (currentUserRole !== 'admin' && singleTask.userId !== currentUserId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own tasks.'
      });
    }

    /* ----- Return the found task ----- */
    return res.status(200).json({
      success: true,
      task: singleTask
    });

  } catch (fetchError) {
    /* ----- Pass unexpected errors to the global error handler ----- */
    next(fetchError);
  }
};

/* =============================================
 * Create New Task
 * ============================================= */

/**
 * createNewTask
 * POST /api/v1/tasks
 *
 * Creates a new task linked to the authenticated user via Prisma.
 * Validates the title field using express-validator.
 * Sets default status to 'pending' if not provided.
 */
const createNewTask = async (req, res, next) => {
  try {
    /* ----- Check for validation errors ----- */
    const validationErrors = validationResult(req);
    if (!validationErrors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors.array()
      });
    }

    /* ----- Extract fields from request body ----- */
    const { title, description, status } = req.body;
    const currentUserId = req.user.id;

    /* ----- Set default status if not provided ----- */
    const taskStatus = status || 'pending';

    /* ----- Create the new task via Prisma ----- */
    const createdTask = await prismaClient.task.create({
      data: {
        title: title,
        description: description || null,
        status: taskStatus,
        userId: currentUserId
      }
    });

    /* ----- Return 201 Created with the new task ----- */
    return res.status(201).json({
      success: true,
      message: 'Task created successfully',
      task: createdTask
    });

  } catch (creationError) {
    /* ----- Pass unexpected errors to the global error handler ----- */
    next(creationError);
  }
};

/* =============================================
 * Update Existing Task
 * ============================================= */

/**
 * updateExistingTask
 * PUT /api/v1/tasks/:id
 *
 * Updates an existing task by its ID using Prisma.
 * Only the task owner or an admin can update the task.
 * Supports partial updates — only provided fields are changed.
 */
const updateExistingTask = async (req, res, next) => {
  try {
    /* ----- Extract the task ID from the route parameter ----- */
    const taskId = parseInt(req.params.id);
    const currentUserId = req.user.id;
    const currentUserRole = req.user.role;

    /* ----- Find the existing task via Prisma ----- */
    const taskToUpdate = await prismaClient.task.findUnique({
      where: { id: taskId }
    });

    /* ----- If no task found, return 404 ----- */
    if (!taskToUpdate) {
      return res.status(404).json({
        success: false,
        message: `Task with ID ${taskId} not found`
      });
    }

    /* ----- Only the task owner or admin can update ----- */
    if (currentUserRole !== 'admin' && taskToUpdate.userId !== currentUserId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only update your own tasks.'
      });
    }

    /* ----- Build update data, falling back to existing values ----- */
    const updatedTitle = req.body.title || taskToUpdate.title;
    const updatedDescription = req.body.description !== undefined
      ? req.body.description
      : taskToUpdate.description;
    const updatedStatus = req.body.status || taskToUpdate.status;

    /* ----- Update the task via Prisma ----- */
    const updatedTask = await prismaClient.task.update({
      where: { id: taskId },
      data: {
        title: updatedTitle,
        description: updatedDescription,
        status: updatedStatus
      }
    });

    /* ----- Return 200 with the updated task ----- */
    return res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      task: updatedTask
    });

  } catch (updateError) {
    /* ----- Pass unexpected errors to the global error handler ----- */
    next(updateError);
  }
};

/* =============================================
 * Delete Task
 * ============================================= */

/**
 * deleteTask
 * DELETE /api/v1/tasks/:id
 *
 * Deletes a task by its ID using Prisma.
 * Only admin users can delete tasks (enforced by route middleware).
 */
const deleteTask = async (req, res, next) => {
  try {
    /* ----- Extract the task ID from the route parameter ----- */
    const taskId = parseInt(req.params.id);

    /* ----- Find the task to confirm it exists before deletion ----- */
    const taskToDelete = await prismaClient.task.findUnique({
      where: { id: taskId }
    });

    /* ----- If no task found, return 404 ----- */
    if (!taskToDelete) {
      return res.status(404).json({
        success: false,
        message: `Task with ID ${taskId} not found`
      });
    }

    /* ----- Delete the task via Prisma ----- */
    await prismaClient.task.delete({
      where: { id: taskId }
    });

    /* ----- Return 200 with success confirmation ----- */
    return res.status(200).json({
      success: true,
      message: `Task with ID ${taskId} deleted successfully`
    });

  } catch (deletionError) {
    /* ----- Pass unexpected errors to the global error handler ----- */
    next(deletionError);
  }
};

module.exports = {
  createTaskValidationRules,
  getAllTasks,
  getSingleTask,
  createNewTask,
  updateExistingTask,
  deleteTask
};
