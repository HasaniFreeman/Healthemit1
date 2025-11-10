import {db} from '../db/db.mjs';
/*
*  csv-parse/sync (https://www.npmjs.com/package/csv-parse)
*  Used for reading and parsing our CSV data.
*/
import { parse } from 'csv-parse/sync';
import fs from 'fs/promises';
import process from 'process';

process.loadEnvFile('../.env');
const DB_NAME = process.env.DB_NAME;
const COLLECTION_NAME = process.env.DB_COLLECTION;
const DB_URL = process.env.ATLAS_URI_DEV;

const owidfilePath = './data/owid-co2-data.csv';
const worldfilePath = './data/world_health_data.csv';

const owidHeaders = ['country', 'year', 'population', 'co2', 'co2PerCapita'];
const worldHeaders = ['country', 'year', 'lifeExpect', 'healthExpend'];

/**
 * Creates a combined data entry with population, CO₂, and life expectancy values.
 * @param {string} country - The country name.
 * @param {number} year - The year of the record.
 * @param {number} population - Population count.
 * @param {number} co2 - Total CO₂ emissions.
 * @param {number} co2PerCapita - CO₂ emissions per person.
 * @param {number} lifeExpectancy - Average life expectancy.
 * @param {number} healthExpend - % of GDP spend on health.
 * @returns {object} A unified country statistics record.
 */
function createEntry(country, year, population, co2, co2PerCapita, lifeExpectancy, healthExpend) {
  return {
    country,
    year,
    population,
    co2,
    co2PerCapita,
    lifeExpectancy,
    healthExpend
  };
}
/**
 * Filters out records older than the year 2000 and keeps only relevant headers.
 * @param {Array<object>} rows - Array of CSV row objects.
 * @param {string[]} headers - List of keys to keep.
 * @returns {Array<object>} Filtered and simplified records.
 */
function filterRecords(rows, headers){
  const acceptedYear = 2000;
  return rows.filter(r => Number(r.year) >= acceptedYear).
    map(r =>{
      const filteredRecord = {};
      for (const header of headers){
        filteredRecord[header] = (header in r) ? r[header] : '';
      }
      return filteredRecord;
    });
}

/**
 * Combines two datasets by matching country and year.
 * @param {Array<object>} filterRec1 - The filtered CO₂ dataset.
 * @param {Array<object>} filterRec2 - The filtered life expectancy dataset.
 * @returns {Array<object>} Merged dataset with both CO₂ and life expectancy.
 */
function combineFilteredRecords(filterRec1, filterRec2){
  const combinedEntries = [];
  for (const entry of filterRec1) {
    const match = filterRec2.find(e =>
      e.country === entry.country && e.year === entry.year);
    if (match) {
      const lifeExpectancy = match.lifeExpect
        ? parseFloat(match.lifeExpect).toFixed(2)
        : null;
      const healthExpenditure = match.healthExpend
        ? parseFloat(match.healthExpend).toFixed(2)
        : null;

      const combinedEntry = createEntry(
        entry.country,
        Number(entry.year),
        Number(entry.population),
        Number(entry.co2),
        Number(entry.co2PerCapita),
        Number(lifeExpectancy),
        Number(healthExpenditure)
      );
      combinedEntries.push(combinedEntry);
    }
  }
  return combinedEntries;
}

/**
 * Seeds the database with parsed and combined CSV data.
 * Connects to MongoDB, processes both CSV files, and inserts the results.
 * @async
 * @returns {Promise<void>}
 */
async function seed() {
  const owidRaw = await fs.readFile(owidfilePath, 'utf-8');
  const worldRaw = await fs.readFile(worldfilePath, 'utf-8');
  /* eslint-disable-next-line camelcase */
  const owidRows = parse(owidRaw, { columns: true, skip_empty_lines: true });
  /* eslint-disable-next-line camelcase */
  const worldRows = parse(worldRaw, { columns: true, skip_empty_lines: true });

  const owidFiltered = filterRecords(owidRows, owidHeaders);

  const worldFiltered = filterRecords(worldRows, worldHeaders);

  const combinedfilterdEntries = combineFilteredRecords(owidFiltered, worldFiltered);

  try {
    await db.connect(DB_NAME, DB_URL);
    await db.setCollection(COLLECTION_NAME);
    const inserted = await db.createMany(combinedfilterdEntries);
    console.log(`Inserted ${inserted} entries`);
  } catch (e) {
    console.error('could not seed');
    console.dir(e);
  } finally {
    await db.close();
  }
}

const seedFuncs = {
  filterRecords, 
  combineFilteredRecords,
  createEntry,
  seed
};
if (process.env.NODE_ENV !== 'test'){
  seed();
}
export default seedFuncs;
