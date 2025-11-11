import express from 'express';
import { db } from '../db/db.mjs';



const router = express.Router();


/**
 * GET /api/countries?year=2022
 * Returns a list of all countries for a specified year
 * Query params: year, defaults to 2022
 */
router.get('/', async (req, res) => {
  try {
    const year = parseInt(req.query.year) || 2022;
    
    const countries = await db.collection.find(
      { year: year },
      { 
        projection: { 
          _id: 0,  
          country: 1,
          year: 1,
          population: 1,
          co2: 1,
          co2PerCapita: 1,
          lifeExpectancy: 1,
          healthExpend: 1,
        } 
      }
    ).toArray();

    res.json({
      success: true,
      count: countries.length,
      data: countries
    });

  } catch (error) {
    console.error('Error in GET /api/countries', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch countries data',
      message: error.message
    });
  }
});

/**
 * GET /api/countries/:country?startYear=2000&endYear=2022
 * Returns time series data for a country over a range of years
 */
router.get('/:country', async (req, res, next) => {
  try {
    const country = req.params.country;
    const startYear = parseInt(req.query.startYear);
    const endYear = parseInt(req.query.endYear);
    
    // If no year range specified, skip this route (let it fall through to /:country/:year)
    if (!startYear || !endYear) {
      return next();
    }
    
    // Query database for year range
    const query = {
      country: country,
      year: { $gte: startYear, $lte: endYear }
    };
    
    const projection = {
      _id: 0,
      country: 1,
      year: 1,
      co2: 1,
      co2PerCapita: 1,
      lifeExpectancy: 1,
      population: 1
    };
    
    const trends = await db.collection.find(query, { projection }).
      sort({ year: 1 }).
      toArray();
    
    if (trends.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No data found for the specified country and year range'
      });
    }
    
    res.json({
      success: true,
      country: country,
      period: `${startYear}-${endYear}`,
      count: trends.length,
      data: trends
    });
    
  } catch (error) {
    next(error);
  }
});

router.get('/:country/:year', async (req, res, next) => {
  try {
    const country = req.params.country;
    const year = Number(req.params.year);
    const projection = {
      _id: 0,
      country: 1,
      year: 1,
      co2: 1,
      lifeExpectancy: 1
    };
    const result = await db.findByCountryYear(country, year, projection);

    if (!result) {
      return res.status(404).json({
        success: false,
        error: 'Data not found for specified country and year'
      });
    }
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

router.get('/names', async (req, res, next) => {
  try {
    const countries = await db.collection.distinct('country');

    const filteredCountries = countries.filter(country => 
      country !== 'North America' && country !== 'World'
    );
    res.json(filteredCountries);
  } catch (error) {
    next(error);
  }
});

export default router; 