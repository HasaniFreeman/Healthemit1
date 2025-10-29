import request from "supertest";
import sinon from 'sinon';
import * as chai from 'chai';
import * as mocha from 'mocha'
import { db } from "../db/db.mjs";
import * as fs from 'node:fs/promises';
import * as csvSync from 'csv-parse/sync'
import seedFuncs from '../utils/seed.mjs'



const expect = chai.expect;


describe("seed.mjs helper functions test", () => {
  const unfilteredRows = [
    { country: 'Canada', year: '1999', population: '123', co2: '8', co2_per_capita: '0.05', gdp: '123', extra1: 'filler', extra2: 'filler' },
    { country: 'Canada', year: '2000', population: '1234', co2: '8', co2_per_capita: '0.06', gdp: '123', extra1: 'filler', extra2: 'filler' },
    { country: 'Canada', year: '2001',  population: '1234', co2: '8', co2_per_capita: '0.07', gdp: '123', extra1: 'filler', extra2: 'filler' }
  ]
  const unfilteredRows2 = [
    { country: 'Canada', year: '1999', },
    { country: 'Canada', year: '2000', population: '1234', life_expectancy: '79.5', extra1: 'filler', extra2: 'filler' },
    { country: 'Canada', year: '2001',  population: '1234',life_expectancy: '79.8', extra1: 'filler', extra2: 'filler' }
  ]
  const allowed_headers = ['country', 'year', 'population', 'co2', 'co2_per_capita' ]
  const allowed_headers2 = ['country', 'year', 'life_expectancy']
  const combined_headers = ['country', 'year', 'population', 'co2', 'co2_per_capita', 'life_expectancy' ]

  const filtered = seedFuncs.filterRecords(unfilteredRows, allowed_headers);
  const filtered2 = seedFuncs.filterRecords(unfilteredRows2, allowed_headers2);

  const combinedRecords = seedFuncs.combineFilteredRecords(filtered,filtered2);

  it('tests filterRecord method', () => {
    expect(filtered).to.have.length(2);
    // help from docs
    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/keys
    // Object.keys return Array of keys
    for (const rec of filtered) {
      for(const key of Object.keys(rec)){
        expect(allowed_headers.includes(key)).to.be.true;
      }
      expect(Object.keys(rec)).to.have.length(5);
    }
  });
  it('tests combineFilteredRecords', () => {
    expect(combinedRecords).to.have.length(2);

    for (const rec of combinedRecords) {
      for(const key of Object.keys(rec)){
        expect(combined_headers.includes(key)).to.be.true;
      }
      expect(Object.keys(rec)).to.have.length(6)
    }
  });
  it('test createEntry test, should return entry obj', () =>{
    const src = combinedRecords[0];
    const entry = seedFuncs.createEntry(
      src.country, src.year, src.population, src.co2, src.co2_per_capita, src.life_expectancy
    );
    expect(entry).to.deep.equal(src);
  });
});

describe("test for seed method and verifying load", () => {
    let connectStub, collectionStub, createManyStub, closeStub;
  
    beforeEach(() => {
      connectStub = sinon.stub(db, 'connect').resolves();
      collectionStub = sinon.stub(db, 'setCollection').resolves();
      createManyStub = sinon.stub(db, 'createMany').resolves();
      closeStub = sinon.stub(db, 'close').resolves();
    });
    
    afterEach(() => {
      sinon.restore();
    });
    it("checks to see if seed properly insert in db", async () => {
      await seedFuncs.seed();
      expect(connectStub.calledOnceWith('web2025')).to.be.true;
      expect(collectionStub.calledOnceWith('countries_stats')).to.be.true;
      expect(createManyStub.calledOnce).to.be.true;
      expect(closeStub.calledOnce).to.be.true;
    });
})
