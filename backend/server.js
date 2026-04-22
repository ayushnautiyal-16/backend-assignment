/**
 * =============================================
 * Express Server — Application Entry Point
 * =============================================
 *
 * Sets up the Express application with:
 *   - Environment variable loading (dotenv)
 *   - CORS for cross-origin requests
 *   - JSON body parsing
 *   - API versioned routes (/api/v1/...)
 *   - 404 and global error handlers
 *   - Prisma database connection verification
 */

/* ----- Load environment variables before anything else ----- */
const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const cors = require('cors');

/* ----- Import Prisma client for connection test ----- */
const prismaClient = require('./src/config/prismaClient');

/* ----- Import route modules ----- */
const authRoutes = require('./src/routes/v1/authRoutes');
const taskRoutes = require('./src/routes/v1/taskRoutes');

/* ----- Import error handling middleware ----- */
const { globalErrorHandler, notFoundHandler } = require('./src/middleware/errorHandler');

/* ----- Initialize the Express application ----- */
const app = express();

/* =============================================
 * Global Middleware
 * ============================================= */

/* ----- Enable CORS for frontend requests ----- */
app.use(cors());

/* ----- Parse incoming JSON request bodies ----- */
app.use(express.json());

/* ----- Parse URL-encoded form data ----- */
app.use(express.urlencoded({ extended: true }));

/* =============================================
 * API Routes (versioned under /api/v1)
 * ============================================= */

/* ----- Health check endpoint to verify server is running ----- */
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

/* ----- Authentication routes: register and login ----- */
app.use('/api/v1/auth', authRoutes);

/* ----- Task CRUD routes: protected by auth middleware ----- */
app.use('/api/v1/tasks', taskRoutes);

/* =============================================
 * Error Handling (must be registered LAST)
 * ============================================= */

/* ----- Catch requests to undefined routes (404) ----- */
app.use(notFoundHandler);

/* ----- Catch all errors thrown in any route or middleware ----- */
app.use(globalErrorHandler);

/* =============================================
 * Start the Server
 * ============================================= */

const serverPort = process.env.PORT || 5000;

const startServer = async () => {
  try {
    /* ----- Verify PostgreSQL is reachable via Prisma before accepting requests ----- */
    await prismaClient.$connect();
    console.log('✅ PostgreSQL Database connected successfully via Prisma');

    app.listen(serverPort, () => {
      console.log(`🚀 Server running on port ${serverPort}`);
      console.log(`📡 API base URL: http://localhost:${serverPort}/api/v1`);
    });
  } catch (connectionError) {
    console.error('❌ Database connection failed:', connectionError.message);
    process.exit(1);
  }
};

startServer();
