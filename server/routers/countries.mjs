import express from 'express';
import { db } from '../db/db.mjs';
import { getCache, setCache } from '../cache/cache.mjs';

const router = express.Router();
const EXCLUDED_REGIONS = ['World', 'North America']; 



// Validation constants 
const VALIDATION = {
  YEAR_MIN: 2000,
  YEAR_MAX: 2022,
  SEARCH_MAX_LENGTH: 30,
  SORT_FIELDS: ['country', 'population', 'co2', 'co2PerCapita', 'lifeExpectancy'],
  SORT_ORDERS: ['asc', 'desc']
};



// Vallidation of middleware functions BELOW: 

// YEAR MUST BE BETWEEN 2000 and 2022
const validateYear = (year, fieldName = 'year') => {
  const parsed = parseInt(year, 10);
  if (isNaN(parsed)) {
    return { valid: false, error: `{fieldName} must be a valid integer`}; 
  }
  if (parsed < VALIDATION.YEAR_MIN || parsed > VALIDATION.YEAR_MAX) {
    return {
      valid: false,
      error: `${fieldName} must be between ${VALIDATION.YEAR_MIN} and ${VALIDATION.YEAR_MAX}`
    };
  }
  return { valid: true, value: parsed };
};

// SEARCH VALUE MUST BE BELOW MAX LENGTH 
const validateSearch = (search) => {
  if (!search) return { valid: true, value: '' };
  
  if (typeof search !== 'string') {
    return { valid: false, error: 'Search value must be a string' };
  }
  
  if (search.length > VALIDATION.SEARCH_MAX_LENGTH) {
    return { 
      valid: false, 
      error: `Search term cannot exceed ${VALIDATION.SEARCH_MAX_LENGTH} characters` 
    };
  }
  
  return { valid: true, value: search.trim() };
};

// VALIDATES SORT BY MUST BE ONE OF THE SORT FIELDS IN VALIDATION 
const validateSortBy = (sortBy) => {
  if (!sortBy) return { valid: true, value: null };
  
  if (!VALIDATION.SORT_FIELDS.includes(sortBy)) {
    return { 
      valid: false, 
      error: `sortBy must be one of: ${VALIDATION.SORT_FIELDS.join(', ')}` 
    };
  }
  
  return { valid: true, value: sortBy };
};

// VALIDATES THE SORT ORDER MUST BE ASC OR DESC
const validateSortOrder = (sortOrder) => {
  if (!sortOrder) return { valid: true, value: 'asc' };
  
  const normalized = sortOrder.toLowerCase();


  if (!VALIDATION.SORT_ORDERS.includes(normalized)) {
    return { 
      valid: false, 
      error: `sortOrder must be one of: ${VALIDATION.SORT_ORDERS.join(', ')}` 
    };
  }
  
  return { valid: true, value: normalized };
};

// VALIDATES THE COUNTRY NAME AS WEEK AS ITS LENGTH, CANNOT BE EMPTY OR TOO LONG 
const validateCountryName = (country) => {
  if (!country || typeof country !== 'string') {
    return { valid: false, error: 'Country name is required and must be a string' };
  }
  
  if (country.trim().length === 0) {
    return { valid: false, error: 'Country name cannot be empty' };
  }
  
  if (country.length > 30) {
    return { valid: false, error: 'Country name is too long' };
  }
  
  return { valid: true, value: country };
};


/**
 * @swagger
 * /api/countries/stats:
 *   get:
 *     summary: Get global statistics for a specified year
 *     description: Returns aggregated statistics including average 
 *       life expectancy, average CO2 per capita, total population, 
 *       and total CO2 emissions for all countries (excluding World and North America aggregates)
 *     tags:
 *       - Statistics
 *     parameters:
 *       - in: query
 *         name: year
 *         schema:
 *           type: integer
 *           default: 2022
 *           minimum: 2000
 *           maximum: 2022
 *         description: Year to fetch statistics for (defaults to 2022)
 *     responses:
 *       200:
 *         description: Successfully retrieved global statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 year:
 *                   type: integer
 *                   example: 2022
 *                 data:
 *                   type: object
 *                   properties:
 *                     avgLifeExpectancy:
 *                       type: string
 *                       description: Average life expectancy in years (1 decimal)
 *                       example: "72.5"
 *                     avgCo2PerCapita:
 *                       type: string
 *                       description: Average CO2 per capita in tons (2 decimals)
 *                       example: "4.79"
 *                     totalPopulation:
 *                       type: number
 *                       description: Total global population
 *                       example: 7900000000
 *                     totalCo2:
 *                       type: string
 *                       description: Total CO2 emissions in megatons (2 decimals)
 *                       example: "35000.50"
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Validation failed"
 *                 details:
 *                   type: object
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Failed to fetch global statistics for a given year"
 *                 message:
 *                   type: string
 *                   example: "Database connection error"
 */
router.get('/stats', async (req, res) => {
  try {

    // Validate the year parameter
    const yearValidation = validateYear(req.query.year || 2022);

    if (!yearValidation.valid) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: { year: yearValidation.error}
      });
    }

    const year = yearValidation.value;

   
    const cacheKey = `stats-${year}`;
    const cachedResult = getCache(cacheKey);
    
  
    if (cachedResult) {
      
      res.set('Cache-Control', 'public, max-age=31536000');
      return res.json(cachedResult);
    }

   
    const countries = await db.collection.find(
      {
        year,
        country: {
          $nin: EXCLUDED_REGIONS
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

    const validLifeExp = countries.filter((c) => c.lifeExpectancy && c.lifeExpectancy > 0);
    const validCo2PerCapita = countries.filter((c) => c.co2PerCapita && c.co2PerCapita > 0);

    const avgLifeExpectancy = validLifeExp.length > 0
      // eslint-disable-next-line max-len
      ? (validLifeExp.reduce((sum, c) => sum + c.lifeExpectancy, 0) / validLifeExp.length).toFixed(1)
      : '0';

    const avgCo2PerCapita = validCo2PerCapita.length > 0
      // eslint-disable-next-line max-len
      ? (validCo2PerCapita.reduce((sum, c) => sum + c.co2PerCapita, 0) / validCo2PerCapita.length).toFixed(2)
      : '0';

    const totalPopulation = countries.reduce((sum, c) => sum + (c.population || 0), 0);
    const totalCo2 = countries.reduce((sum, c) => sum + (c.co2 || 0), 0).toFixed(2);

   
    const result = {
      success: true,
      year,
      data: {
        avgLifeExpectancy,
        avgCo2PerCapita,
        totalPopulation,
        totalCo2
      }
    };
    
  
    setCache(cacheKey, result);
    
    
    res.set('Cache-Control', 'public, max-age=31536000');
    res.json(result);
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
 * @swagger
 * /api/countries:
 *   get:
 *     summary: Get filtered and sorted list of countries
 *     description: Returns a list of countries with filtering by year 
 *       and search term, and sorting capabilities. Excludes World and North America aggregates.
 *     tags:
 *       - Countries
 *     parameters:
 *       - in: query
 *         name: year
 *         schema:
 *           type: integer
 *           default: 2022
 *           minimum: 2000
 *           maximum: 2022
 *         description: Year to fetch data for (defaults to 2022)
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *           maxLength: 30
 *         description: Country name filter (case-insensitive partial match)
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [country, population, co2, co2PerCapita, lifeExpectancy]
 *         description: Field to sort by
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: asc
 *         description: Sort order (asc or desc, defaults to asc)
 *     responses:
 *       200:
 *         description: Successfully retrieved countries list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 count:
 *                   type: integer
 *                   description: Number of countries returned
 *                   example: 195
 *                 filters:
 *                   type: object
 *                   properties:
 *                     year:
 *                       type: integer
 *                       example: 2022
 *                     search:
 *                       type: string
 *                       example: "united"
 *                     sortBy:
 *                       type: string
 *                       example: "population"
 *                     sortOrder:
 *                       type: string
 *                       example: "desc"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       country:
 *                         type: string
 *                         example: "United States"
 *                       year:
 *                         type: integer
 *                         example: 2022
 *                       population:
 *                         type: number
 *                         example: 333287557
 *                       co2:
 *                         type: number
 *                         description: Total CO2 emissions in megatons
 *                         example: 5000.1
 *                       co2PerCapita:
 *                         type: number
 *                         description: CO2 per capita in tons
 *                         example: 15.0
 *                       lifeExpectancy:
 *                         type: number
 *                         description: Average life expectancy in years
 *                         example: 76.4
 *                       healthExpend:
 *                         type: number
 *                         description: Health expenditure
 *                         example: 10
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Validation failed"
 *                 details:
 *                   type: object
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Failed to fetch countries data"
 *                 message:
 *                   type: string
 */
router.get('/', async (req, res) => {
  try {

    // Validate query parameters
    const validationErrors = {};
    
    const yearValidation = validateYear(req.query.year || 2022);
    if (!yearValidation.valid) {
      validationErrors.year = yearValidation.error;
    }
    
    const searchValidation = validateSearch(req.query.search);
    if (!searchValidation.valid) {
      validationErrors.search = searchValidation.error;
    }
    
    const sortByValidation = validateSortBy(req.query.sortBy);
    if (!sortByValidation.valid) {
      validationErrors.sortBy = sortByValidation.error;
    }
    
    const sortOrderValidation = validateSortOrder(req.query.sortOrder);
    if (!sortOrderValidation.valid) {
      validationErrors.sortOrder = sortOrderValidation.error;
    }

    // If the validation fails, return the error 
    if (Object.keys(validationErrors).length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: validationErrors 
      });
    }

    // Extracted the values once validated
    const year = yearValidation.value;
    const search = searchValidation.value;
    const sortBy = sortByValidation.value;
    const sortOrder = sortOrderValidation.value === 'desc' ? -1 : 1;

   
    const cacheKey = `countries-list-${year}-${search || 'none'}-${sortBy || 'none'}-${sortOrder}`;
    const cachedResult = getCache(cacheKey);
    
    if (cachedResult) {
      res.set('Cache-Control', 'public, max-age=31536000');
      return res.json(cachedResult);
    }

    const filter = {
      year,
      country: {
        $nin: EXCLUDED_REGIONS
      }
    };

    if (search) {
      filter.country = {
        ...filter.country,
        $regex: search,
        $options: 'i'
      };
    }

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
          healthExpend: 1
        }
      }
    ).sort(sort).toArray();

    if (sortBy) {
      countries.sort((a, b) => {
        const aVal = a[sortBy];
        const bVal = b[sortBy];

        if (aVal === null || aVal === undefined) return 1;
        if (bVal === null || bVal === undefined) return -1;

        if (aVal < bVal) return sortOrder === 1 ? -1 : 1;
        if (aVal > bVal) return sortOrder === 1 ? 1 : -1;
        return 0;
      });
    }

    const result = {
      success: true,
      count: countries.length,
      filters: {
        year,
        search,
        sortBy,
        sortOrder: sortOrder === 1 ? 'asc' : 'desc'
      },
      data: countries
    };
    
    setCache(cacheKey, result);
    res.set('Cache-Control', 'public, max-age=31536000');
    res.json(result);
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
 * @swagger
 * /api/countries/years:
 *   get:
 *     summary: Get all years between 2000-2022 in the dataset
 *     description: Returns a sorted list of all distinct years available in the database
 *     tags:
 *       - Metadata
 *     responses:
 *       200:
 *         description: Successfully retrieved years list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 count:
 *                   type: integer
 *                   description: Number of years available
 *                   example: 23
 *                 data:
 *                   type: array
 *                   items:
 *                     type: integer
 *                   example: [2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 
 *                     2008, 2009, 2010, 2011, 2012, 2013, 2014, 
 *                     2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022]
 *       500:
 *         description: Server error
 */
router.get('/years', async (req, res, next) => {
  try {
    
    const cacheKey = 'years-list';
    const cachedResult = getCache(cacheKey);
    
    if (cachedResult) {
      res.set('Cache-Control', 'public, max-age=31536000');
      return res.json(cachedResult);
    }
    
    const years = await db.collection.distinct('year');

    const numericYears = years.
      map((year) => Number(year)).
      filter((year) => Number.isFinite(year));

    const filteredYears = numericYears.filter((year) => year >= 2000 && year <= 2022);

    const sortedYears = filteredYears.sort((a, b) => a - b);

    const result = {
      success: true,
      count: sortedYears.length,
      data: sortedYears
    };
    
    setCache(cacheKey, result);
    res.set('Cache-Control', 'public, max-age=31536000');
    res.json(result);
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/countries/names:
 *   get:
 *     summary: Get all country names
 *     description: Returns a list of all distinct country 
 *       names in the database (excludes World and North America aggregates)
 *     tags:
 *       - Metadata
 *     responses:
 *       200:
 *         description: Successfully retrieved country names
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: string
 *               example: ["Afghanistan", "Albania", "Algeria", "Andorra", "Angola"]
 *       500:
 *         description: Server error
 */
router.get('/names', async (req, res, next) => {
  try {
    const cacheKey = 'countries-names';
    
    
    let filteredCountries = getCache(cacheKey);
    
    
    if (!filteredCountries) {
      const countries = await db.collection.distinct('country');
      
      filteredCountries = countries.filter((country) =>
        !EXCLUDED_REGIONS.includes(country)
      );
      
      setCache(cacheKey, filteredCountries);  
    }
    res.set('Cache-Control', 'public, max-age=31536000');
    res.json({
      success: true,
      data: filteredCountries
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/countries/{country}:
 *   get:
 *     summary: Get time series data for a specific country
 *     description: Returns historical data for a country over 
 *       a specified year range (requires both startYear and endYear query parameters)
 *     tags:
 *       - Country Details
 *     parameters:
 *       - in: path
 *         name: country
 *         required: true
 *         schema:
 *           type: string
 *         description: Country name (case-sensitive)
 *         example: "Canada"
 *       - in: query
 *         name: startYear
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 2000
 *           maximum: 2022
 *         description: Start year of the range
 *         example: 2000
 *       - in: query
 *         name: endYear
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 2000
 *           maximum: 2022
 *         description: End year of the range
 *         example: 2022
 *     responses:
 *       200:
 *         description: Successfully retrieved time series data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 country:
 *                   type: string
 *                   example: "Canada"
 *                 period:
 *                   type: string
 *                   example: "2000-2022"
 *                 count:
 *                   type: integer
 *                   description: Number of data points returned
 *                   example: 23
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       country:
 *                         type: string
 *                         example: "Canada"
 *                       year:
 *                         type: integer
 *                         example: 2000
 *                       co2:
 *                         type: number
 *                         description: Total CO2 emissions in megatons
 *                         example: 550.3
 *                       co2PerCapita:
 *                         type: number
 *                         description: CO2 per capita in tons
 *                         example: 14.2
 *                       lifeExpectancy:
 *                         type: number
 *                         description: Average life expectancy in years
 *                         example: 79.2
 *                       population:
 *                         type: number
 *                         example: 30685730
 *                       healthExpend:
 *                         type: number
 *                         description: Health expenditure
 *                         example: 10
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Validation failed"
 *                 details:
 *                   type: object
 *       404:
 *         description: No data found for specified country and year range
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "No data found for the specified country and year range"
 *       500:
 *         description: Server error
 */
router.get('/:country', async (req, res, next) => {
  try {

    // Validation country name
    const countryValidation = validateCountryName(req.params.country);


    if (!countryValidation.valid) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: { country: countryValidation.error }
      });
    }

    const country = countryValidation.value;

    // Check if query parameters exist
    if (!req.query.startYear || !req.query.endYear) {
      return next();
    }

    // Validate the years 
    const validationErrors = {};
    
    const startYearValidation = validateYear(req.query.startYear, 'startYear');
    if (!startYearValidation.valid) {
      validationErrors.startYear = startYearValidation.error;
    }
    
    const endYearValidation = validateYear(req.query.endYear, 'endYear');
    if (!endYearValidation.valid) {
      validationErrors.endYear = endYearValidation.error;
    }
    
    // Check if startYear <= endYear
    if (startYearValidation.valid && endYearValidation.valid) {
      if (startYearValidation.value > endYearValidation.value) {
        validationErrors.yearRange = 'startYear must be less than or equal to endYear';
      }
    }
    
    if (Object.keys(validationErrors).length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: validationErrors
      });
    }

    const startYear = startYearValidation.value;
    const endYear = endYearValidation.value;

    
    const cacheKey = `country-trends-${country}-${startYear}-${endYear}`;
    const cachedResult = getCache(cacheKey);
    
    if (cachedResult) {
      res.set('Cache-Control', 'public, max-age=31536000');
      return res.json(cachedResult);
    }
    
    const query = {
      country,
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

    const trends = await db.collection.find(query, { projection }).sort({ year: 1 }).toArray();

    if (trends.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No data found for the specified country and year range'
      });
    }
    
    const result = {
      success: true,
      country,
      period: `${startYear}-${endYear}`,
      count: trends.length,
      data: trends
    };
    
    setCache(cacheKey, result);
    res.set('Cache-Control', 'public, max-age=31536000');
    res.json(result);
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/countries/{country}/{year}/totals:
 *   get:
 *     summary: Get CO2 and population totals for a specific country and year
 *     description: Returns only CO2 emissions and population data for a single
 *       country in a specific year
 *     tags:
 *       - Country Details
 *     parameters:
 *       - in: path
 *         name: country
 *         required: true
 *         schema:
 *           type: string
 *         description: Country name (case-sensitive)
 *         example: "Canada"
 *       - in: path
 *         name: year
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 2000
 *           maximum: 2022
 *         description: Year to fetch data for
 *         example: 2022
 *     responses:
 *       200:
 *         description: Successfully retrieved country totals
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     co2:
 *                       type: number
 *                       description: Total CO2 emissions in megatons
 *                       example: 550.3
 *                     population:
 *                       type: number
 *                       description: Total population
 *                       example: 38000000
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Invalid year"
 *       404:
 *         description: No data found for specified country and year
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "No data found for the specified country and year"
 *       500:
 *         description: Server error
 */
router.get('/:country/:year/totals', async (req, res, next) => {
  try {
    const countryValidation = validateCountryName(req.params.country);
    
    if (!countryValidation.valid) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: { country: countryValidation.error }
      });
    }
    
    const country = countryValidation.value;
    
    const yearValidation = validateYear(req.params.year);
    
    if (!yearValidation.valid) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: { year: yearValidation.error }
      });
    }
    
    const year = yearValidation.value;
    
    const cacheKey = `totals-${country}-${year}`;
    const cachedResult = getCache(cacheKey);
    
    if (cachedResult) {
      res.set('Cache-Control', 'public, max-age=31536000');
      return res.json(cachedResult);
    }
    
    const countryData = await db.collection.find(
      {
        country: country,
        year: year,
      },
      {
        projection: {
          co2: 1,
          population: 1,
        }
      }
    ).toArray();
    if (countryData.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No data found for the specified country and year'
      });
    }
    
    const result = {
      success: true,
      data: countryData[0]
    };
    
    setCache(cacheKey, result);
    res.set('Cache-Control', 'public, max-age=31536000');
    res.json(result);
  } catch (error) {
    next(error);
  }
});



/**
 * @swagger
 * /api/countries/{country}/{year}:
 *   get:
 *     summary: Get data for a specific country and year
 *     description: Returns detailed data for a single country in a specific year
 *     tags:
 *       - Country Details
 *     parameters:
 *       - in: path
 *         name: country
 *         required: true
 *         schema:
 *           type: string
 *         description: Country name (case-sensitive)
 *         example: "Canada"
 *       - in: path
 *         name: year
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 2000
 *           maximum: 2022
 *         description: Year to fetch data for
 *         example: 2022
 *     responses:
 *       200:
 *         description: Successfully retrieved country data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     country:
 *                       type: string
 *                       example: "Canada"
 *                     year:
 *                       type: integer
 *                       example: 2022
 *                     co2:
 *                       type: number
 *                       description: Total CO2 emissions in megatons
 *                       example: 550.3
 *                     lifeExpectancy:
 *                       type: number
 *                       description: Average life expectancy in years
 *                       example: 82.9
 *                     population:
 *                       type: number
 *                       description: population
 *                       example: 500000
 *                     healthExpend:
 *                       type: number
 *                       description: Health expenditure as percentage of GDP
 *                       example: 10.5
 *       404:
 *         description: Data not found for specified country and year
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "Data not found for specified country and year"
 *       500:
 *         description: Server error
 */

router.get('/:country/:year', async (req, res, next) => {
  try {

    // Validate the country name
    const countryValidation = validateCountryName(req.params.country);
    
    if (!countryValidation.valid) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: { country: countryValidation.error }
      });
    }


    const country = countryValidation.value;

    // Year validation
    const yearValidation = validateYear(req.params.year);
    
    if (!yearValidation.valid) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: { year: yearValidation.error }
      });
    }
    
    const year = yearValidation.value;

    
    const cacheKey = `country-year-${country}-${year}`;
    const cachedResult = getCache(cacheKey);
    
    if (cachedResult) {
      res.set('Cache-Control', 'public, max-age=31536000');
      return res.json(cachedResult);
    }
    
    const projection = {
      _id: 0,
      country: 1,
      year: 1,
      co2: 1,
      lifeExpectancy: 1,
      population: 1,
      healthExpend: 1
    };
    const result = await db.findByCountryYear(country, year, projection);

    if (!result) {
      return res.status(404).json({
        success: false,
        error: 'Data not found for specified country and year'
      });
    }
    
    const response = {
      success: true,
      data: result
    };
    
    setCache(cacheKey, response);
    res.set('Cache-Control', 'public, max-age=31536000');
    res.json(response);
  } catch (error) {
    next(error);
  }
});

export default router;
