
import express from 'express';
import process from 'node:process';

// Routers
import countriesRouter from './routers/countries.mjs';
//import combinedRouter from './routers/combined.mjs';
//import countryTrendsRouter from './routers/countryTrends.mjs';

// Load my .env file 
process.loadEnvFile("./server/.env");

// Initializes the express app 
const app = express();

// Middleware
app.use(express.json());

// For URL-encoded data 
app.use(express.urlencoded({ extended: true }));

// Static files to be served from the public directory 
app.use(express.static('./public'));

// CORS middleware 
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  next();
});

// Mount routers for API requests 
app.use('/api/countries', countriesRouter);
//app.use('/api/combined', combinedRouter);
//app.use('/api/country-trends', countryTrendsRouter);

// Root end point, shows basic API info 
app.get('/', (req, res) => {
  res.json({
    message: 'World Data API, CO2, Health Statistics',
    database: process.env.DB_NAME || 'web2025',
    collection: process.env.DB_COLLECTION || 'country_stats',
    endpoints: {
      countries: {
        list: 'GET /api/countries?year=2020',
        byName: 'GET /api/countries/Canada'
      },
      combined: {
        correlation: 'GET /api/combined?year=2020&metric=co2_per_capita'
      },
      countryTrends: {
        timeSeries: 'GET /api/country-trends/Canada?startYear=2000&endYear=2022',
        compare: 'GET /api/country-trends/Canada/compare?countries=United States,Germany&metric=co2_per_capita'
      }
    },
    availableMetrics: ['population', 'co2', 'co2_per_capita', 'life_expectancy']
  });
});


// If not found 404 error handler 
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.path
  });
});

// Default error handler 
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

export default app;