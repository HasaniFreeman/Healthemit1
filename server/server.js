import express from  'express';
import countriesRouter from './routers/countries.js';
import combinedRouter from './routers/combined.js';
import countryTrendsRouter from './routes/countriTrends.js';


// Initialize app to an express application
const app = express();

// Define port to run on the .env defined port or default to 3000
const PORT = process.env.PORT || 3000;

// Middleware section
app.use(express.json());

// Let the app handle URL encoded data, from week 4-7 
app.use(express.urlencoded({ extended: true}));

// Static files to be served in public directory
app.use(express.static('../client/public'));

// API Routes 
app.use('/api/countries', countriesRouter);
app.use('/api/combined', combinedRouter);
app.use('/api/country-trends', countryTrendsRouter);

// Root of the rout, serves the index.html file
app.get('/', (req, res) => {
    res.sendFile('../client/index.html');
});

// 404 Error Handler 
app.use((req, res) => {
    res.status(400).json({
        error: '404 Not Found',
        message: `Route ${req.url} not found`
    });
});


// Custom Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        error: 'Internal Server Error',
        message: err.message
    });
});

// Starts the server 
app.listen(PORT, () => {
    console.log(`HealthEmit server running on http://localhost:${PORT}`);
    console.log(`API endpoints available at http://localhost:${PORT}/api`);
});






