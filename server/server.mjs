import express from 'express';
import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

// Routers
import countriesRouter from './routers/countries.mjs';

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'HealthEmit API Documentation',
    version: '1.0.0',
  },
  servers: [
    {
      url: 'http://localhost:5000',
      description: 'Development server',
    },
  ],
};

const options = {
  swaggerDefinition,
  // Paths to files containing OpenAPI definitions
  apis: ['./server/routers/countries.mjs'],
};

const swaggerSpec = swaggerJSDoc(options);

// Initializes the express app 
const app = express();

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Static files to be served
app.use(express.static('./client/dist'));

// CORS middleware 
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  next();
});

// Mount router for API requests 
app.use('/api/countries', countriesRouter);


// If not found 404 error handler 
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.path
  });
});

// Default error handler 
/* eslint-disable-next-line no-unused-vars */
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

export default app;