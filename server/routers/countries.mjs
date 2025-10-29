import express from 'express';
import { DB } from '../db/db.mjs';

const dbInstance = new DB();
await dbInstance.connect('web2025');
await dbInstance.setCollection('country_stats');

const router = express.Router();


/**
 * GET /api/countries
 * Returns a list of all countries with latest year 2022
 */
router.get('/', async (req, res) => {
    try {
        // Queries the latest year 2022 for all countries
        const countries = await dbInstance.collection.find(
            { year: 2022 },
            { 
                projection: { 
                    _id: 0,  
                    country: 1,
                    year: 1,
                    population: 1,
                    co2: 1,
                    co2_per_capita: 1,
                    life_expectancy: 1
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
      co2_per_capita: 1,
      life_expectancy: 1,
      population: 1
    };
    
    const trends = await dbInstance.collection.find(query, { projection })
      .sort({ year: 1 })
      .toArray();
    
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
            country: 1,
            year: 1,
            co2: 1,
            life_expectancy: 1
        };
        const result = await dbInstance.findByCountryYear(country, year, projection);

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
    }catch (error) {
        next(error)
    };
});

export default router; 