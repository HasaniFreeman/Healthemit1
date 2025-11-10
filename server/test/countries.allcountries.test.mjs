import { expect } from 'chai';
import request from 'supertest';
import sinon from 'sinon';
import app from '../server.mjs';
import { db } from '../db/db.mjs';

describe('GET /api/countries', function() {
  let findStub;
  let mockCollection;
  
  beforeEach(function() {
    
    // Create a mock collection with stubbed methods since we aren't supposed to connect to
    // a real database
    mockCollection = {
      find: sinon.stub(),
      findOne: sinon.stub()
    };
    
    // Stubs db.collection to return our mock
    sinon.stub(db, 'collection').value(mockCollection);
    
    // Stubs our find method in the mock collection
    findStub = mockCollection.find.returns({
      toArray: sinon.stub()
    });
  });
  
  afterEach(function() {
    sinon.restore();
  });

  // Remove the after hook that calls db.close() since we're not connecting
  // after(async () => {
  //   await db.close();
  // });

  it('should return all countries for year 2022 with correct structure', async function() {
    const mockData = [
      {
        country: 'Afghanistan',
        year: 2022,
        population: 40578846,
        co2: 10.5,
        co2PerCapita: 0.260,
        lifeExpectancy: '64.8'
      },
      {
        country: 'Canada',
        year: 2022,
        population: 38929902,
        co2: 550.3,
        co2PerCapita: 14.2,
        lifeExpectancy: '82.9'
      },
      {
        country: 'United States',
        year: 2022,
        population: 333287557,
        co2: 5000.1,
        co2PerCapita: 15.0,
        lifeExpectancy: '76.4'
      }
    ];
    
    // Configure the stub to return mock data
    findStub.returns({
      toArray: sinon.stub().resolves(mockData)
    });
    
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
    
    findStub.returns({
      toArray: sinon.stub().rejects(dbError)
    });
    
    const res = await request(app)
      .get('/api/countries')
      .expect(500);
    
    expect(res.body).to.have.property('success', false);
    expect(res.body).to.have.property('error', 'Failed to fetch countries data');
    expect(res.body).to.have.property('message', 'Database connection failed');
  });
});