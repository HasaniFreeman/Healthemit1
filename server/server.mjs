import express from 'express';
import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import compression from 'compression';

import countriesRouter from './routers/countries.mjs';

/**
 * Swagger/OpenAPI specification definition
 * @type {Object}
 */
const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'HealthEmit API Documentation',
    version: '1.0.0',
  },
};

/**
 * Swagger JSDoc options
 * @type {Object}
 */
const options = {
  swaggerDefinition,
  apis: ['./server/routers/countries.mjs'],
};

const swaggerSpec = swaggerJSDoc(options);

/**
 * Express application instance
 * @type {express.Application}
 */
const app = express();

// Compression middleware
app.use(compression());

// API documentation endpoint
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec)); 

// Static files with cache control
app.use(express.static('./client/dist', {
  setHeaders: (res, path) => {
    if (path.endsWith('.html')) {
      res.set('Cache-Control', 'no-cache');
    } else {
      res.set('Cache-Control', 'public, max-age=31536000');
    }
  }
}));

// API routes
app.use('/api/countries', countriesRouter);

/**
 * 404 Not Found error handler.
 * Handles requests to undefined endpoints.
 * 
 * @param {express.Request} req - Express request object
 * @param {express.Response} res - Express response object
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.path
  });
});

/**
 * Global error handler middleware.
 * Catches and handles all unhandled errors in the application.
 * 
 * @param {Error} err - Error object
 * @param {express.Request} req - Express request object
 * @param {express.Response} res - Express response object
 * @param {express.NextFunction} next - Express next function
 */
/* eslint-disable-next-line no-unused-vars */
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

export default app;