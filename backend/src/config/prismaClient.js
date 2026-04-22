/**
 * =============================================
 * Prisma Client Singleton
 * =============================================
 *
 * Creates and exports a single Prisma Client instance
 * to be used across the entire application.
 * Using a singleton prevents multiple connections from being
 * created during hot-reloading in development.
 */

const { PrismaClient } = require('@prisma/client');

/* ----- Create a single Prisma Client instance for the app ----- */
const prismaClient = new PrismaClient();

module.exports = prismaClient;
