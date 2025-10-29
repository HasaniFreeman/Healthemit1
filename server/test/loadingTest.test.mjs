import request from "supertest";
import sinon from 'sinon';
import * as chai from 'chai';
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
  const combinedHeaders = ['country', 'year', 'population', 'co2', 'co2_per_capita', 'life_expectancy' ]

  const filtered = seedFuncs.filterRecords(unfilteredRows, allowed_headers);
  const filtered2 = seedFuncs.filterRecords(unfilteredRows2, allowed_headers2);

  const combinedRecords = seedFuncs.combinedRecords(filtered,filtered2);

  it('tests filterRecord method', () => {
    expect(filtered).to.have.length(2);
    // help from docs
    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/keys
    // Object.keys return Array of keys
    for (const rec of filtered) {
      for(const key of Object.keys(rec)){
        expect(allowed_headers.includes(key).to.be.true);
      }
    }
  });
  it('tests combineFilteredRecords', () => {
    expect
  })
)};

  it('tests filterRecords method', filterRecords(){
    const owidRawCsv =
    [
      'country,year,iso_code,population,gdp,co2,co2_per_capita',
      'Canada,2020,CAD,12345678,987654321,7.5,0.05'
    ]
    readFileStub.resolves(owidRawCsv);

    const parsedOwid = 
    {
      country: 'Canada',
      year: '2020',
      iso_code: 'CAD',
      population: '12345678',
      gdp: '987654321',
      co2: '7.5',
      co2_per_capita: '0.05'
    }
    parseStub.resolves(parsedOwid);
  });
});