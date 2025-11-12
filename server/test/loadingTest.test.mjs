import sinon from 'sinon';
import * as chai from 'chai';
import { db } from '../db/db.mjs';
import seedFuncs from '../utils/seed.mjs';



const expect = chai.expect;


describe('seed.mjs helper functions test', () => {
  const unfilteredRows = [
    { country: 'Canada', year: '1999', population: '123', co2: '8', co2PerCapita: '0.05', 
      gdp: '123', extra1: 'filler', extra2: 'filler' },
    { country: 'Canada', year: '2000', population: '1234', co2: '8', co2PerCapita: '0.06', 
      gdp: '123', extra1: 'filler', extra2: 'filler' },
    { country: 'Canada', year: '2001',  population: '1234', co2: '8', co2PerCapita: '0.07', 
      gdp: '123', extra1: 'filler', extra2: 'filler' }
  ];
  const unfilteredRows2 = [
    { country: 'Canada', year: '1999', },
    { country: 'Canada', year: '2000', population: '1234', lifeExpectancy: '79.5', 
      extra1: 'filler', extra2: 'filler', healthExpend: '10' },
    { country: 'Canada', year: '2001',  population: '1234', lifeExpectancy: '79.8', 
      extra1: 'filler', extra2: 'filler', healthExpend: '10' }
  ];
  const allowedHeaders = ['country', 'year', 'population', 'co2', 'co2PerCapita'];
  const allowedHeaders2 = ['country', 'year', 'lifeExpectancy', 'healthExpend'];
  const combinedHeaders = ['country', 'year', 'population', 'co2', 
    'co2PerCapita', 'lifeExpectancy', 'healthExpend'];

  const filtered = seedFuncs.filterRecords(unfilteredRows, allowedHeaders);
  const filtered2 = seedFuncs.filterRecords(unfilteredRows2, allowedHeaders2);

  const combinedRecords = seedFuncs.combineFilteredRecords(filtered, filtered2);
  

  it('tests filterRecord method', () => {
    expect(filtered).to.have.length(2);
    // help from docs
    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/keys
    // Object.keys return Array of keys
    for (const rec of filtered) {
      for(const key of Object.keys(rec)){
        expect(allowedHeaders.includes(key)).to.be.true;
      }
      expect(Object.keys(rec)).to.have.length(5);
    }
  });
  it('tests combineFilteredRecords', () => {
    expect(combinedRecords).to.have.length(2);

    for (const rec of combinedRecords) {
      for(const key of Object.keys(rec)){
        expect(combinedHeaders.includes(key)).to.be.true;
      }
      expect(Object.keys(rec)).to.have.length(7);
    }
  });
  it('test createEntry test, should return entry obj', () =>{
    const src = combinedRecords[0];
    const entry = seedFuncs.createEntry(
      // eslint-disable-next-line max-len
      src.country, src.year, src.population, src.co2, src.co2PerCapita, src.lifeExpectancy, src.healthExpend
    );
    expect(entry).to.deep.equal(src);
  });
});

describe('test for seed method and verifying load', () => {
  let connectStub;
  let collectionStub;
  let createManyStub;
  let closeStub;
  
  const mockdbName = 'web2025';
  const mockUrl = 'abc';
  const mockCollection = 'countries_stats';
  beforeEach(() => {
    connectStub = sinon.stub(db, 'connect').resolves();
    collectionStub = sinon.stub(db, 'setCollection').resolves();
    createManyStub = sinon.stub(db, 'createMany').resolves();
    closeStub = sinon.stub(db, 'close').resolves();
  });
    
  afterEach(() => {
    sinon.restore();
  });

  it('checks to see if seed properly insert in db', async () => {
    await seedFuncs.seed(mockdbName, mockUrl, mockCollection);
    expect(connectStub.calledOnceWith('web2025')).to.be.true;
    expect(collectionStub.calledOnceWith('countries_stats')).to.be.true;
    expect(createManyStub.calledOnce).to.be.true;
    expect(closeStub.calledOnce).to.be.true;
  });
});
