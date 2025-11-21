import { expect } from 'chai';
import request from 'supertest';
import sinon from 'sinon';
import app from '../server.mjs';
import { db } from '../db/db.mjs';
import { clearCache } from '../cache/cache.mjs';

// Tried to cover multiple test cases for my 2 newly added routes, done with the help of AI
// Stubbed the collection before each test, restored it afterEach function
describe('Countries API Tests', function() {
  let mockCollection;
  
  beforeEach(function() {
    clearCache();
    // Mock collection stubs the methods
    mockCollection = {
      find: sinon.stub()
    };
    
    // Stubs db.collection, returns our mock
    sinon.stub(db, 'collection').value(mockCollection);
  });
  
  afterEach(function() {
    sinon.restore();
  });

  describe('GET /api/countries/stats', function() {
    
    it('should return global statistics for year 2022', async function() {
      const mockData = [
        {
          population: 40578846,
          co2: 10.5,
          co2PerCapita: 0.260,
          lifeExpectancy: 64.8
        },
        {
          population: 38929902,
          co2: 550.3,
          co2PerCapita: 14.2,
          lifeExpectancy: 82.9
        },
        {
          population: 333287557,
          co2: 5000.1,
          co2PerCapita: 15.0,
          lifeExpectancy: 76.4
        }
      ];
      
      mockCollection.find.returns({
        toArray: sinon.stub().resolves(mockData)
      });
      
      const res = await request(app).get('/api/countries/stats?year=2022').expect(200).
        expect('Content-Type', /json/);
      
      expect(res.body).to.have.property('success', true);
      expect(res.body).to.have.property('year', 2022);
      expect(res.body).to.have.property('data').that.is.an('object');
      
      // Check that statistics are calculated
      expect(res.body.data).to.have.property('avgLifeExpectancy');
      expect(res.body.data).to.have.property('avgCo2PerCapita');
      expect(res.body.data).to.have.property('totalPopulation');
      expect(res.body.data).to.have.property('totalCo2');
      
      // Verify calculated values
      expect(res.body.data.avgLifeExpectancy).to.equal('74.7'); 
      expect(res.body.data.avgCo2PerCapita).to.equal('9.82'); 
      expect(res.body.data.totalPopulation).to.equal(412796305); 
      expect(res.body.data.totalCo2).to.equal('5560.90'); 
    });

    it('should default to year 2022 when no year parameter provided', async function() {
      const mockData = [];
      
      mockCollection.find.returns({
        toArray: sinon.stub().resolves(mockData)
      });
      
      const res = await request(app).get('/api/countries/stats').expect(200);
      
      expect(res.body).to.have.property('year', 2022);
      
      // Verify the query was called with year 2022
      expect(mockCollection.find.calledOnce).to.be.true;
      const queryFilter = mockCollection.find.firstCall.args[0];
      expect(queryFilter).to.have.property('year', 2022);
    });

    it('should exclude World and North America from statistics', async function() {
      mockCollection.find.returns({
        toArray: sinon.stub().resolves([])
      });
      
      await request(app).get('/api/countries/stats?year=2020').expect(200);
      
      const queryFilter = mockCollection.find.firstCall.args[0];
      expect(queryFilter).to.have.property('country');
      expect(queryFilter.country).to.have.property('$nin');
      expect(queryFilter.country.$nin).to.include('World');
      expect(queryFilter.country.$nin).to.include('North America');
    });

    it('should handle countries with missing life expectancy data', async function() {
      const mockData = [
        {
          population: 100000,
          co2: 10,
          co2PerCapita: 1.0,
          lifeExpectancy: 70
        },
        {
          population: 200000,
          co2: 20,
          co2PerCapita: 2.0,
          lifeExpectancy: 0 
        }
      ];
      
      mockCollection.find.returns({
        toArray: sinon.stub().resolves(mockData)
      });
      
      const res = await request(app).get('/api/countries/stats?year=2020').expect(200);
      
      // Should only average countries with valid life expectancy (> 0)
      expect(res.body.data.avgLifeExpectancy).to.equal('70.0');
    });

    it('should return 500 error when database query fails', async function() {
      const dbError = new Error('Database connection failed');
      
      mockCollection.find.returns({
        toArray: sinon.stub().rejects(dbError)
      });
      
      const res = await request(app).get('/api/countries/stats?year=2022').expect(500);
      
      expect(res.body).to.have.property('success', false);
      expect(res.body).to.have.
        property('error', 'Failed to fetch global statistics for a given year');
      expect(res.body).to.have.property('message', 'Database connection failed');
    });
  });

  describe('GET /api/countries', function() {
    
    it('should return all countries for year 2022 with correct structure', async function() {
      const mockData = [
        {
          country: 'Afghanistan',
          year: 2022,
          population: 40578846,
          co2: 10.5,
          co2PerCapita: 0.260,
          lifeExpectancy: 64.8
        },
        {
          country: 'Canada',
          year: 2022,
          population: 38929902,
          co2: 550.3,
          co2PerCapita: 14.2,
          lifeExpectancy: 82.9
        },
        {
          country: 'United States',
          year: 2022,
          population: 333287557,
          co2: 5000.1,
          co2PerCapita: 15.0,
          lifeExpectancy: 76.4
        }
      ];
      
      mockCollection.find.returns({
        sort: sinon.stub().returnsThis(),
        toArray: sinon.stub().resolves(mockData)
      });
      
      const res = await request(app).get('/api/countries').
        expect(200).expect('Content-Type', /json/);
      
      expect(res.body).to.have.property('success', true);
      expect(res.body).to.have.property('count', 3);
      expect(res.body).to.have.property('data').that.is.an('array');
      expect(res.body.data).to.have.lengthOf(3);
      
      // Verify filter structure
      expect(res.body).to.have.property('filters');
      expect(res.body.filters).to.have.property('year', 2022);
      expect(res.body.filters).to.have.property('search', '');
      expect(res.body.filters).to.have.property('sortBy', null);
      expect(res.body.filters).to.have.property('sortOrder', 'asc');
    });

    it('should filter countries by search term (case-insensitive)', async function() {
      const mockData = [
        {
          country: 'Canada',
          year: 2022,
          population: 38929902,
          co2: 550.3,
          co2PerCapita: 14.2,
          lifeExpectancy: 82.9
        }
      ];
      
      mockCollection.find.returns({
        sort: sinon.stub().returnsThis(),
        toArray: sinon.stub().resolves(mockData)
      });
      
      const res = await request(app).get('/api/countries?year=2022&search=can').expect(200);

      expect(res.body.data).to.have.lengthOf(1);
      expect(res.body.data[0].country).to.equal('Canada');
      expect(res.body.filters.search).to.equal('can');
      
      // Verify the query included regex search
      const queryFilter = mockCollection.find.firstCall.args[0];
      expect(queryFilter.country).to.have.property('$regex', 'can');
      expect(queryFilter.country).to.have.property('$options', 'i');
    });

    it('should sort countries by population in ascending order', async function() {
      const mockData = [
        { country: 'Canada', population: 38929902, co2: 550.3 },
        { country: 'Afghanistan', population: 40578846, co2: 10.5 },
        { country: 'United States', population: 333287557, co2: 5000.1 }
      ];
      
      const sortStub = sinon.stub().returnsThis();
      mockCollection.find.returns({
        sort: sortStub,
        toArray: sinon.stub().resolves(mockData)
      });
      
      await request(app).get('/api/countries?year=2022&sortBy=population&sortOrder=asc').
        expect(200);
      
      // Verify sort was called with correct parameters
      expect(sortStub.calledOnce).to.be.true;
      expect(sortStub.firstCall.args[0]).to.deep.equal({ population: 1 });
    });

    it('should sort countries by population in descending order', async function() {
      const mockData = [
        { country: 'United States', population: 333287557, co2: 5000.1 },
        { country: 'Afghanistan', population: 40578846, co2: 10.5 },
        { country: 'Canada', population: 38929902, co2: 550.3 }
      ];
      
      const sortStub = sinon.stub().returnsThis();
      mockCollection.find.returns({
        sort: sortStub,
        toArray: sinon.stub().resolves(mockData)
      });
      
      await request(app).get('/api/countries?year=2022&sortBy=population&sortOrder=desc').
        expect(200);
      
      // Verify sort was called with -1 for descending
      expect(sortStub.calledOnce).to.be.true;
      expect(sortStub.firstCall.args[0]).to.deep.equal({ population: -1 });
    });

    it('should sort countries by co2PerCapita', async function() {
      const mockData = [
        { country: 'Afghanistan', co2PerCapita: 0.260 },
        { country: 'Canada', co2PerCapita: 14.2 },
        { country: 'United States', co2PerCapita: 15.0 }
      ];
      
      const sortStub = sinon.stub().returnsThis();
      mockCollection.find.returns({
        sort: sortStub,
        toArray: sinon.stub().resolves(mockData)
      });
      
      await request(app).get('/api/countries?year=2022&sortBy=co2PerCapita&sortOrder=asc').
        expect(200);
      
      expect(sortStub.firstCall.args[0]).to.deep.equal({ co2PerCapita: 1 });
    });

    
    it('should exclude World and North America from results', async function() {
      mockCollection.find.returns({
        sort: sinon.stub().returnsThis(),
        toArray: sinon.stub().resolves([])
      });
      
      await request(app).get('/api/countries?year=2022').expect(200);
      
      const queryFilter = mockCollection.find.firstCall.args[0];
      expect(queryFilter).to.have.property('country');
      expect(queryFilter.country).to.have.property('$nin');
      expect(queryFilter.country.$nin).to.include('World');
      expect(queryFilter.country.$nin).to.include('North America');
    });

    it('should handle null values in sorting (push to end)', async function() {
      const mockData = [
        { country: 'Canada', co2: 550.3 },
        { country: 'Unknown', co2: null },
        { country: 'United States', co2: 5000.1 }
      ];
      
      mockCollection.find.returns({
        sort: sinon.stub().returnsThis(),
        toArray: sinon.stub().resolves(mockData)
      });
      
      const res = await request(app).get('/api/countries?year=2022&sortBy=co2&sortOrder=asc').
        expect(200);
      
      // The additional sorting logic should push null to the end
      const countries = res.body.data;
      expect(countries[countries.length - 1].country).to.equal('Unknown');
    });

    it('should default to year 2022 when no year provided', async function() {
      mockCollection.find.returns({
        sort: sinon.stub().returnsThis(),
        toArray: sinon.stub().resolves([])
      });
      
      await request(app).get('/api/countries').expect(200);
      
      const queryFilter = mockCollection.find.firstCall.args[0];
      expect(queryFilter).to.have.property('year', 2022);
    });

    it('should accept different years', async function() {
      mockCollection.find.returns({
        sort: sinon.stub().returnsThis(),
        toArray: sinon.stub().resolves([])
      });
      
      await request(app).get('/api/countries?year=2015').expect(200);
      
      const queryFilter = mockCollection.find.firstCall.args[0];
      expect(queryFilter).to.have.property('year', 2015);
    });

    it('should include projection to exclude _id', async function() {
      mockCollection.find.returns({
        sort: sinon.stub().returnsThis(),
        toArray: sinon.stub().resolves([])
      });
      
      await request(app).get('/api/countries?year=2022').expect(200);
      
      const projection = mockCollection.find.firstCall.args[1];
      expect(projection).to.have.property('projection');
      expect(projection.projection).to.have.property('_id', 0);
      expect(projection.projection).to.have.property('country', 1);
      expect(projection.projection).to.have.property('year', 1);
      expect(projection.projection).to.have.property('population', 1);
    });

    it('should return 500 error when database query fails', async function() {
      const dbError = new Error('Database connection failed');
      
      mockCollection.find.returns({
        sort: sinon.stub().returnsThis(),
        toArray: sinon.stub().rejects(dbError)
      });
      
      const res = await request(app).get('/api/countries').expect(500);
      
      expect(res.body).to.have.property('success', false);
      expect(res.body).to.have.property('error', 'Failed to fetch countries data');
      expect(res.body).to.have.property('message', 'Database connection failed');
    });

    it('should return empty array when no countries match search', async function() {
      mockCollection.find.returns({
        sort: sinon.stub().returnsThis(),
        toArray: sinon.stub().resolves([])
      });
      
      const res = await request(app).get('/api/countries?year=2022&search=zzzzz').expect(200);
      
      expect(res.body.data).to.be.an('array').that.is.empty;
      expect(res.body.count).to.equal(0);
    });
  });

  describe('API Integration Tests', function() {
    
    it('should handle fetching stats and countries for the same year', async function() {
      const mockCountriesData = [
        { country: 'Canada', population: 38929902, co2: 550.3, 
          co2PerCapita: 14.2, lifeExpectancy: 82.9 }
      ];
      
      mockCollection.find.returns({
        sort: sinon.stub().returnsThis(),
        toArray: sinon.stub().resolves(mockCountriesData)
      });
      
      // First request for stats
      const statsRes = await request(app).get('/api/countries/stats?year=2020').expect(200);
      
      expect(statsRes.body.year).to.equal(2020);
      
      // Reset stub for second request
      mockCollection.find.returns({
        sort: sinon.stub().returnsThis(),
        toArray: sinon.stub().resolves(mockCountriesData)
      });
      
      // Second request for countries
      const countriesRes = await request(app).get('/api/countries?year=2020').expect(200);
      
      expect(countriesRes.body.filters.year).to.equal(2020);
    });
  });

  describe('Edge Cases', function() {
    
    it('should handle year as string and convert to integer', async function() {
      mockCollection.find.returns({
        sort: sinon.stub().returnsThis(),
        toArray: sinon.stub().resolves([])
      });
      
      await request(app).get('/api/countries?year=2020').expect(200);
      
      const queryFilter = mockCollection.find.firstCall.args[0];
      expect(queryFilter.year).to.be.a('number');
      expect(queryFilter.year).to.equal(2020);
    });

    it('should reject invalid sort order with 400 error', async function() {
      const res = await request(app).
        get('/api/countries?sortBy=population&sortOrder=invalid').
        expect(400);
      
      expect(res.body.success).to.equal(false);
      expect(res.body.error).to.equal('Validation failed');
      expect(res.body.details.sortOrder).to.equal('sortOrder must be one of: asc, desc');
    });

    it('should handle empty search string', async function() {
      mockCollection.find.returns({
        sort: sinon.stub().returnsThis(),
        toArray: sinon.stub().resolves([])
      });
      
      await request(app).get('/api/countries?year=2022&search=').expect(200);
      
      const queryFilter = mockCollection.find.firstCall.args[0];
      // Should not include $regex when search is empty
      expect(queryFilter.country).to.not.have.property('$regex');
    });
  });
});
