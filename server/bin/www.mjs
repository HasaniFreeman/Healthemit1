import app from '../server.mjs';
import { db } from '../db/db.mjs';
import process from 'node:process';

process.loadEnvFile("./server/.env");


const PORT = process.env.PORT || 3000;
const DB_NAME = process.env.DB_NAME || 'web2025';
const COLLECTION_NAME = process.env.DB_COLLECTION || 'countries_stats';

// async function starts the server 
async function startServer() {
  try {
    // Connects to DATABASE
    console.log(`Connecting to database: ${DB_NAME}`);
    await db.connect(DB_NAME);
    await db.setCollection(COLLECTION_NAME);
    console.log(`Connected to collection: ${COLLECTION_NAME}`);

    // HTTP REQUESTS
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Access the API at http://localhost:${PORT}`);
      console.log(`Database: ${DB_NAME}.${COLLECTION_NAME}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown, from Assignment 2
process.on('SIGINT', async () => {
  console.log('Shutting down gracefully');
  await db.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Shutting down gracefully');
  await db.close();
  process.exit(0);
});

await startServer();