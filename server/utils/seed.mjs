import {db} from '../db/db.mjs';
import { parse } from 'csv-parse/sync';
import fs from 'fs/promises';

const filterdEntries =  [];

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

async function seed() {
  const owidRaw = await fs.readFile(owidfilePath, 'utf-8');
  const worldRaw = await fs.readFile(worldfilePath, 'utf-8');

  const owidRows = parse(owidRaw, { columns: true, skip_empty_lines: true });
  const worldRows = parse(worldRaw, { columns: true, skip_empty_lines: true });

  const owidFiltered = owidRows
    .filter(r => Number(r.year) >= 2000)
    .map(r => {
      const filteredRecord = {};
      for (const header of owid_headers){
        filteredRecord[header] = (header in r) ? r[header] : '';
      }
      return filteredRecord;
    });

  const worldFiltered = worldRows
    .filter(r => Number(r.year) >= 2000)
    .map(r => {
      const filteredRecord = {};
      for (const header of world_headers){
        filteredRecord[header] = (header in r) ? r[header] : '';
      }
      return filteredRecord;
    });

  for (const owidEntry of owidFiltered) {
    const match = worldFiltered.find(e =>
      e.country === owidEntry.country && e.year === owidEntry.year);
    if (match) {
      const life_expectancy = match.life_expect
        ? parseFloat(match.life_expect).toFixed(2)
        : null;

      const combinedEntry = createEntry(
        owidEntry.country,
        Number(owidEntry.year),
        Number(owidEntry.population),
        Number(owidEntry.co2),
        Number(owidEntry.co2_per_capita),
        life_expectancy
      );
      filterdEntries.push(combinedEntry);
    }
  }

  try {
    await db.connect('web2025');
    await db.setCollection('country_stats');
    const inserted = await db.createMany(filterdEntries);
    console.log(`Inserted ${inserted} entries`);
  } catch (e) {
    console.error('could not seed');
    console.dir(e);
  } finally {
    await db.close();
  }
}

await seed();
