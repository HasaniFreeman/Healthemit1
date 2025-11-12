import express from 'express';
import { db } from '../db/db.mjs';



const router = express.Router();


/**
 * GET /api/countries/stats?year=2022
 * Returns global statistics for a specificed year
 * Query params: year, defaults to 2022
 */
router.get('/stats', async (req, res) => {
  try {
    const year = parseInt(req.query.year) || 2022;
    
    // Our seed when parsing returns World and North America which aren't countries 
    // $nin removes them, stands for not in [values]
    // Reference: https://www.mongodb.com/docs/manual/reference/operator/query/nin
    const countries = await db.collection.find(
      { year: year,
        country: {
          $nin: ['World', 'North America']
        }
      },
      { 
        projection: { 
          population: 1,
          co2: 1,
          co2PerCapita: 1,
          lifeExpectancy: 1,
          healthExpend: 1
        } 
      }
    ).toArray();

    // Calculate global average statistics for a given year
    const validLifeExp = countries.filter(c => c.lifeExpectancy > 0);
    const validCo2PerCapita = countries.filter(c => c.co2PerCapita > 0);
    
    const avgLifeExpectancy = validLifeExp.length > 0
      ? (validLifeExp.reduce((sum, c) => sum + c.lifeExpectancy, 0) / 
      validLifeExp.length).toFixed(1)
      : '0';
    
    const avgCo2PerCapita = validCo2PerCapita.length > 0
      ? (validCo2PerCapita.reduce((sum, c) => sum + c.co2PerCapita, 0) / 
      validCo2PerCapita.length).toFixed(2)
      : '0';
    
    const totalPopulation = countries.reduce((sum, c) => sum + (c.population || 0), 0);
    const totalCo2 = countries.reduce((sum, c) => sum + (c.co2 || 0), 0).toFixed(2);

    res.json({
      success: true,
      year: year,
      data: {
        avgLifeExpectancy,
        avgCo2PerCapita,
        totalPopulation,
        totalCo2
      }
    });

  } catch (error) {
    console.error('Error in GET /api/countries/stats', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch global statistics for a given year',
      message: error.message
    });
  }
});

/**
 * GET /api/countries?year=2022&search=&sortBy=&sortOrder=asc
 * Returns a filtered and sorted list of countries 
 * Query Parameters: 
 * - year: defaults to 2022
 * - search: country name filter (case-insensitive)
 * - sortBy: the key to sort by
 * - sortOrder: 'asc', ir 'desc', defaults to 'asc'
 */
router.get('/', async (req, res) => {
  try {
    const year = parseInt(req.query.year) || 2022;
    const search = req.query.search || '';
    const sortBy = req.query.sortBy || null;
    const sortOrder = req.query.sortOrder === 'desc' ? -1 : 1;

    // Query filter 
    const filter = {
      year: year,
      country: {
        $nin: ['World', 'North America']
      }
    };

    // If a search filter is provided
    // $regex symbol is what to search by
    // 'i' options is case-insensitivity
    if (search) {
      filter.country = {
        ...filter.country,
        $regex: search,
        $options: 'i'
      };
    }

    // Builds the sort object 
    const sort = {};
    if (sortBy) {
      sort[sortBy] = sortOrder;
    }

    const countries = await db.collection.find(
      filter,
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
    ).sort(sort).toArray();

    // Handles null values in sorting (just pushes them to the end)
    if (sortBy) {
      countries.sort((a, b) => {
        const aVal = a[sortBy];
        const bVal = b[sortBy];

        // Handle null/undefined values
        if (aVal === null || aVal === undefined) return 1;
        if (bVal === null || bVal === undefined) return -1;

        // Regular comparison
        if (aVal < bVal) return sortOrder === 1 ? -1 : 1;
        if (aVal > bVal) return sortOrder === 1 ? 1 : -1;
        return 0;
      });
    }

    res.json({
      success: true,
      count: countries.length,
      filters: {
        year,
        search,
        sortBy,
        sortOrder: sortOrder === 1 ? 'asc' : 'desc'
      },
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
      population: 1,
      healthExpend: 1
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
      lifeExpectancy: 1,
      healthExpend: 1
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
router.get('/years', async (req, res, next) => {
  try {
    const years = await db.collection.distinct('year');

    const numericYears = years.map(year => Number(year));
    const filteredYears = numericYears.filter(year => Number.isFinite(year));
    const sortedYears = filteredYears.sort((a, b) => a - b);

    res.json({
      success: true,
      count: sortedYears.length,
      data: sortedYears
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