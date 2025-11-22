import request from 'supertest';
import sinon from 'sinon';
import * as chai from 'chai';
const expect = chai.expect;
import { db } from '../db/db.mjs';
import app from '../server.mjs';
import { clearCache } from '../cache/cache.mjs';

describe('GET api/countries/names', () => {
  let mockCollection;
  
  beforeEach(() => {
    clearCache();
    mockCollection = {
      distinct: sinon.stub()
    };
    // Stubs db.collection to return our mock
    sinon.stub(db, 'collection').value(mockCollection);
  });
    
  afterEach(() => {
    sinon.restore();
  });

  it('returns 200 and list of country names', async () => {
    mockCollection.distinct.resolves([
      'Afghanistan',
      'Canada',
      'World',
      'North America',
      'Algeria'
    ]);

    const res = await request(app).get('/api/countries/names');

    expect(res.status).to.equal(200);
    expect(res.body).to.be.an('object');
    expect(res.body).to.have.property('success', true);
    expect(res.body).to.have.property('data').that.is.an('array');
    const countries = res.body.data;
    // Ensure blacklist removed:
    expect(countries).to.not.include('World');
    expect(countries).to.not.include('North America');

    // Ensure others present:
    expect(countries).to.have.length(3);
  });
  it('returns 500 on DB error', async () => {
    mockCollection.distinct.rejects(new Error('DB down'));

    const res = await request(app).get('/api/countries/names');

    expect(res.status).to.equal(500);
    expect(res.body.error).to.equal('Internal server error');
  });
});


describe('GET api/countries/:country/:year ', () => {
  let findStub;

  beforeEach(() => {
    clearCache();
    findStub = sinon.stub(db, 'findByCountryYear');
  });
  
  afterEach(() => {
    sinon.restore();
  });
  
  it('returns 200 and the expected JSON shape', async () => {
    // Fake DB result
    findStub.resolves({
      country: 'Afghanistan',
      year: 2000,
      co2: 1.047,
      lifeExpectancy: 55.3,
      population: 50000,
      healthExpend: 8.5 
    });

    const res = await request(app).get('/api/countries/Afghanistan/2000');
    expect(res.status).to.equal(200);
    expect(res.body.success).to.equal(true);
    expect(res.body.data).to.include({
      country: 'Afghanistan',
      year: 2000,
      co2: 1.047,
      lifeExpectancy: 55.3,
      population: 50000,
      healthExpend: 8.5 
    });
  });

  it('returns 404 when no doc is found', async () => {
    findStub.resolves(null);

    const res = await request(app).get('/api/countries/Afghanistan/1999');
    expect(res.status).to.equal(400);
    expect(res.body.success).to.equal(false);
    expect(res.body.error).to.equal('Validation failed');
  });

  it('returns 500 on DB error', async () => {
    findStub.rejects(new Error('DB down'));

    const res = await request(app).get('/api/countries/Afghanistan/2000');
    expect(res.status).to.equal(500);
    expect(res.body.error).to.equal('Internal server error');
  });
});

describe('GET api/countries/:country?startYear=X&endYear=Y', () => {
  let collectionStub;

  beforeEach(() => {
    clearCache();
    // Stub the DB instance & methods used by the router
    collectionStub = sinon.stub(db, 'collection');
  });
  
  afterEach(() => {
    sinon.restore();
  });

  it('returns 200 and the expected JSON shape for year range', async () => {
    // Mock the collection.find() chain
    const mockFind = {
      sort: sinon.stub().returnsThis(),
      toArray: sinon.stub().resolves([
        {
          country: 'Canada',
          year: 2020,
          co2: 526.582,
          co2PerCapita: 13.795,
          lifeExpectancy: '81.66',
          population: 38171901
        },
        {
          country: 'Canada',
          year: 2021,
          co2: 540.312,
          co2PerCapita: 14.051,
          lifeExpectancy: '81.59',
          population: 38454058
        }
      ])
    };
    
    collectionStub.value({
      find: sinon.stub().returns(mockFind)
    });

    const res = await request(app).get('/api/countries/Canada?startYear=2020&endYear=2021');
    expect(res.status).to.equal(200);
    expect(res.body.success).to.equal(true);
    expect(res.body.country).to.equal('Canada');
    expect(res.body.period).to.equal('2020-2021');
    expect(res.body.count).to.equal(2);
    expect(res.body.data).to.have.length(2);
    expect(res.body.data[0]).to.include({
      country: 'Canada',
      year: 2020,
      co2: 526.582,
      lifeExpectancy: '81.66'
    });
  });

  it('returns 404 when no data found for year range', async () => {
    // Mock empty result
    const mockFind = {
      sort: sinon.stub().returnsThis(),
      toArray: sinon.stub().resolves([])
    };
    
    collectionStub.value({
      find: sinon.stub().returns(mockFind)
    });
    // eslint-disable-next-line max-len
    const res = await request(app).get('/api/countries/NonExistentCountry?startYear=2020&endYear=2021');
    expect(res.status).to.equal(404);
    expect(res.body.success).to.equal(false);
    expect(res.body.error).to.equal('No data found for the specified country and year range');
  });

  it('returns 500 on DB error for year range', async () => {
    // Mock DB error
    const mockFind = {
      sort: sinon.stub().returnsThis(),
      toArray: sinon.stub().rejects(new Error('DB connection failed'))
    };
    
    collectionStub.value({
      find: sinon.stub().returns(mockFind)
    });

    const res = await request(app).get('/api/countries/Canada?startYear=2020&endYear=2021');
    expect(res.status).to.equal(500);
    expect(res.body.error).to.equal('Internal server error');
  });

  it('skips this route when no year parameters provided', async () => {
    // This test verifies the route falls through to next() when no year params
    const res = await request(app).get('/api/countries/Canada');
    expect(res.status).to.equal(404);
    expect(res.body.error).to.equal('Endpoint not found');
  });
});

describe('GET api/countries/years', () => {
  let collectionStub;

  beforeEach(() => {
    clearCache();
    collectionStub = sinon.stub(db, 'collection');
  });

  afterEach(() => {
    sinon.restore();
  });

  it('returns sorted numeric years', async () => {
    const distinctStub = sinon.stub().resolves([2022, '2020', 'invalid', Infinity]);
    collectionStub.value({
      distinct: distinctStub
    });

    const res = await request(app).get('/api/countries/years');

    expect(distinctStub.calledOnceWithExactly('year')).to.equal(true);
    expect(res.status).to.equal(200);
    expect(res.body.success).to.equal(true);
    expect(res.body.count).to.equal(2);
    expect(res.body.data).to.deep.equal([2020, 2022]);
  });

  it('returns 500 when distinct throws', async () => {
    const distinctStub = sinon.stub().rejects(new Error('DB failure'));
    collectionStub.value({
      distinct: distinctStub
    });

    const res = await request(app).get('/api/countries/years');

    expect(res.status).to.equal(500);
    expect(res.body.success).to.equal(false);
    expect(res.body.error).to.equal('Internal server error');
  });
});

describe('GET api/countries/:country/:year/totals', () => {
  let collectionStub;

  beforeEach(() => {
    clearCache();
    collectionStub = sinon.stub(db, 'collection');
  });
  
  afterEach(() => {
    sinon.restore();
  });

  it('returns 200 and the expected JSON shape with co2 and population', async () => {
    const mockFind = {
      toArray: sinon.stub().resolves([
        {
          co2: 550.3,
          population: 38929902
        }
      ])
    };
    
    collectionStub.value({
      find: sinon.stub().returns(mockFind)
    });

    const res = await request(app).get('/api/countries/Canada/2022/totals');
    expect(res.status).to.equal(200);
    expect(res.body.success).to.equal(true);
    expect(res.body.data).to.include({
      co2: 550.3,
      population: 38929902
    });
  });

  it('returns 404 when no data found for country and year', async () => {
    const mockFind = {
      toArray: sinon.stub().resolves([])
    };
    
    collectionStub.value({
      find: sinon.stub().returns(mockFind)
    });

    const res = await request(app).get('/api/countries/NonExistentCountry/2022/totals');
    expect(res.status).to.equal(404);
    expect(res.body.success).to.equal(false);
    expect(res.body.error).to.equal('No data found for the specified country and year');
  });

  
});