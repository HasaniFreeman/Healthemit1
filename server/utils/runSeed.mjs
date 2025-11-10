import seedFuncs from './seed.mjs';
import process from 'node:process';

process.loadEnvFile('../../.env');

const DB_NAME = process.env.DB_NAME;
const COLLECTION_NAME = process.env.DB_COLLECTION;
const DB_URL = process.env.ATLAS_URI_DEV;

seedFuncs.seed(DB_NAME, DB_URL, COLLECTION_NAME);