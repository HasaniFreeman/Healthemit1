import {db} from '../db/db.mjs';

// Using csv-parse/sync library to parse out csv files
import { parse } from 'csv-parse/sync';
import fs from 'fs/promises';

const owidfilePath = './data/owid-co2-data.csv';
const worldfilePath = './data/world_health_data.csv';

const owidHeaders = ['country', 'year', 'population', 'co2', 'co2PerCapita'];
const worldHeaders = ['country', 'year', 'lifeExpect'];

function createEntry(country, year, population, co2, co2PerCapita, lifeExpectancy) {
  return {
    country,
    year,
    population,
    co2,
    co2PerCapita,
    lifeExpectancy
  };
}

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

function combineFilteredRecords(filterRec1, filterRec2){
  const combinedEntries = [];
  for (const entry of filterRec1) {
    const match = filterRec2.find(e =>
      e.country === entry.country && e.year === entry.year);
    if (match) {
      const lifeExpectancy = match.lifeExpect
        ? parseFloat(match.lifeExpect).toFixed(2)
        : null;

      const combinedEntry = createEntry(
        entry.country,
        Number(entry.year),
        Number(entry.population),
        Number(entry.co2),
        Number(entry.co2PerCapita),
        Number(lifeExpectancy)
      );
      combinedEntries.push(combinedEntry);
    }
  }
  return combinedEntries;
}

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
    await db.connect('web2025');
    await db.setCollection('countries_stats');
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
