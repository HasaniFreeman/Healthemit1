import {db} from '../db/db.mjs';
import { parse } from 'csv-parse/sync';
import fs from 'fs/promises';

let combinedfilterdEntries =  [];

const owidfilePath = './server/data/owid-co2-data.csv';
const worldfilePath = './server/data/world_health_data.csv';

const owid_headers = ['country', 'year', 'population', 'co2', 'co2_per_capita'];
const world_headers = ['country', 'year', 'life_expect'];

function createEntry(country,year,population,co2,co2_per_capita,life_expectancy) {
  return {
    country,
    year,
    population,
    co2,
    co2_per_capita,
    life_expectancy
  };
}

function filterRecords(rows, headers){
  const acceptedYear = 2000
  return rows.filter(r => Number(r.year) >= acceptedYear)
  .map(r =>{
    const filteredRecord = {};
    for (const header of headers){
      filteredRecord[header] = (header in r) ? r[header] : '';
    }
      return filteredRecord;
    });
}

function combineFilteredRecords(filterRec1, filterRec2){
  const combinedEntries = []
  for (const entry of filterRec1) {
    const match = filterRec2.find(e =>
      e.country === entry.country && e.year === entry.year);
    if (match) {
      const life_expectancy = match.life_expect
        ? parseFloat(match.life_expect).toFixed(2)
        : null;

      const combinedEntry = createEntry(
        entry.country,
        Number(entry.year),
        Number(entry.population),
        Number(entry.co2),
        Number(entry.co2_per_capita),
        Number(life_expectancy)
      );
      combinedEntries.push(combinedEntry);
    }
  }
  return combinedEntries;
}

async function seed() {
  const owidRaw = await fs.readFile(owidfilePath, 'utf-8');
  const worldRaw = await fs.readFile(worldfilePath, 'utf-8');

  const owidRows = parse(owidRaw, { columns: true, skip_empty_lines: true });
  const worldRows = parse(worldRaw, { columns: true, skip_empty_lines: true });

  const owidFiltered = filterRecords(owidRows, owid_headers);

  const worldFiltered = filterRecords(worldRows, world_headers);

  combinedfilterdEntries = combineFilteredRecords(owidFiltered, worldFiltered);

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
await seed();

helperFuncs = {
  filterRecords, 
  combineFilteredRecords,
  createEntry,
  seed
};
export default helperFuncs;