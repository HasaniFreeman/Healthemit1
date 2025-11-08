import express from 'express';
import process from 'node:process';

// Routers
import countriesRouter from './routers/countries.mjs';


// Initializes the express app 
const app = express();

// Middleware
app.use(express.json());

// For URL-encoded data 
app.use(express.urlencoded({ extended: true }));

// Static files to be served
app.use(express.static('../client/dist'));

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