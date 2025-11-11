import express from 'express';
import { db } from '../db/db.mjs';

const router = express.Router();

/**
 * @swagger
 * /api/countries:
 *   get:
 *     summary: Returns a list of all countries for a specified year
 *     tags: [Countries]
 *     parameters:
 *       - in: query
 *         name: year
 *         schema:
 *           type: integer
 *           default: 2022
 *         required: false
 *         description: The year to fetch data for. Defaults to 2022 if not provided.
 *     responses:
 *       '200':
 *         description: A JSON array of country data for the specified year.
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
 *                   example: 150
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       country:
 *                         type: string
 *                       year:
 *                         type: integer
 *                       population:
 *                         type: number
 *                       co2:
 *                         type: number
 *                       co2PerCapita:
 *                         type: number
 *                       lifeExpectancy:
 *                         type: number
 *       '500':
 *         description: Failed to fetch data from the server.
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
 *                   example: Failed to fetch countries data
 *                 message:
 *                   type: string
 *                   example: Database connection error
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
          lifeExpectancy: 1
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
 * @swagger
 * /api/countries/{country}:
 *   get:
 *     summary: Returns time series data for a specific country over a range of years
 *     tags: [Countries]
 *     parameters:
 *       - in: path
 *         name: country
 *         schema:
 *           type: string
 *         required: true
 *         description: The name of the country (case-sensitive)
 *       - in: query
 *         name: startYear
 *         schema:
 *           type: integer
 *         required: true
 *         description: The starting year for the time series data
 *       - in: query
 *         name: endYear
 *         schema:
 *           type: integer
 *         required: true
 *         description: The ending year for the time series data
 *     responses:
 *       '200':
 *         description: A JSON object containing the time series data for the country.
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
 *                   example: "United States"
 *                 period:
 *                   type: string
 *                   example: "2000-2022"
 *                 count:
 *                   type: integer
 *                   example: 23
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       country:
 *                         type: string
 *                       year:
 *                         type: integer
 *                       co2:
 *                         type: number
 *                       co2PerCapita:
 *                         type: number
 *                       lifeExpectancy:
 *                         type: number
 *                       population:
 *                         type: number
 *       '404':
 *         description: No data was found for the specified parameters.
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
 *                   example: No data found for the specified country and year range
 *       '500':
 *         description: Server error.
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

/**
 * @swagger
 * /api/countries/{country}/{year}:
 *   get:
 *     summary: Returns specific data for a single country and a single year
 *     tags: [Countries]
 *     parameters:
 *       - in: path
 *         name: country
 *         schema:
 *           type: string
 *         required: true
 *         description: The name of the country (case-sensitive)
 *       - in: path
 *         name: year
 *         schema:
 *           type: integer
 *         required: true
 *         description: The specific year to fetch data for
 *     responses:
 *       '200':
 *         description: A JSON object with data for the specified country and year.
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
 *                       example: 2020
 *                     co2:
 *                       type: number
 *                       example: 549.34
 *                     lifeExpectancy:
 *                       type: number
 *                       example: 82.05
 *       '404':
 *         description: No data was found for the specified parameters.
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
 *                   example: Data not found for specified country and year
 *       '500':
 *         description: Server error.
 */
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

export default router;