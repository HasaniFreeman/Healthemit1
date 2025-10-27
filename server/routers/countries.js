import express from 'express';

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

