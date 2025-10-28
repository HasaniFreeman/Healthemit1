import express from 'express';
import { DB } from '../db/db.mjs';

const dbInstance = new DB();
await dbInstance.connect('web2025');
await dbInstance.setCollection('countries_stats');
const db = dbInstance.db;

const router = express.Router();

/**
 * GET /api/countries
 * Returns a list of all countries with basic stats.
 */

router.get('/', async (req, res) => {
    try {
        // TODO: We're gonna have to replace this with an actual MongoDB query

        // Sample response 
        const mockCountries = [
            {
                country: 'Afghanistan',
                countryCode: 'AFG',
                latestYear: 2022,
                popualtion: 40578846,
                co2PerCapita: 0.260,
                lifeExpectancy: 64.8,
                healthExpenditurePercent: null,
            }
        ];

        res.json({
            success: true,
            count: mockCountries.length,
            data: mockCountries
        });
        
    } catch (error) {
        console.errorr('Error in GET /api/countries', error);
        res.status(500).json({
            sucess: false,
            error: 'Failed to fetch countrries data',
            message: error.message
        });
    }
});

router.get('/:country/:year', async (req, res) => {
    try {
        const { country, year } = req.params;
        const entry = await db.collection('countries_stats').findOne({
            country: country,
            year: Number(year)
        });
        if (!entry) {
            return res.status(404).json({
                success: false,
                error: 'Data not found for specified country and year'
            });
        }
        const result = {
            country: entry.country,
            year: entry.year,
            co2: entry.co2,
            lifeExpectancy: entry.life_expectancy,
        };
        res.json({
            success: true,
            data: result
        });
    } catch (error) {
        console.error('Error in GET /api/countries/:country/:year', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch country data',
            message: error.message
        });
    }
});

