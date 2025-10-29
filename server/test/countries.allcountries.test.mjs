import { expect } from 'chai';
import request from 'supertest';
import sinon from 'sinon';
import app from '../server.mjs';
import { db } from '../db/db.mjs';

describe('GET /api/countries', function() {
  let findStub;
  let toArrayStub;
  

  beforeEach(function() {
    toArrayStub = sinon.stub();
    
    // Create a stub for the find method that returns an object with toArray
    findStub = sinon.stub(db.collection, 'find').returns({
      toArray: toArrayStub
    });
  });
  
  afterEach(function() {
    // Restore the original methods
    sinon.restore();
  });

  it('should return all countries for year 2022 with correct structure', async function() {
    const mockData = [
      {
        country: 'Afghanistan',
        year: 2022,
        population: 40578846,
        co2: 10.5,
        co2_per_capita: 0.260,
        life_expectancy: '64.8'
      },
      {
        country: 'Canada',
        year: 2022,
        population: 38929902,
        co2: 550.3,
        co2_per_capita: 14.2,
        life_expectancy: '82.9'
      },
      {
        country: 'United States',
        year: 2022,
        population: 333287557,
        co2: 5000.1,
        co2_per_capita: 15.0,
        life_expectancy: '76.4'
      }
    ];
    
    toArrayStub.resolves(mockData);
    
    const res = await request(app)
      .get('/api/countries')
      .expect(200)
      .expect('Content-Type', /json/);
    

    expect(res.body).to.have.property('success', true);
    expect(res.body).to.have.property('count', 3);
    expect(res.body).to.have.property('data').that.is.an('array');
    expect(res.body.data).to.have.lengthOf(3);
    

    expect(findStub.calledOnce).to.be.true;
    expect(findStub.firstCall.args[0]).to.deep.equal({ year: 2022 });
    expect(findStub.firstCall.args[1]).to.have.property('projection');
  });


  it('should return 500 error when database query fails', async function() {
    const dbError = new Error('Database connection failed');
    toArrayStub.rejects(dbError);
    
    const res = await request(app)
      .get('/api/countries')
      .expect(500);
    
    expect(res.body).to.have.property('success', false);
    expect(res.body).to.have.property('error', 'Failed to fetch countries data');
    expect(res.body).to.have.property('message', 'Database connection failed');
  });

});

