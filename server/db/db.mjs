import { MongoClient, ServerApiVersion } from 'mongodb';

/**
 * Singleton instance of the DB class
 * @type {DB|null}
 */
let instance = null;

/**
 * Database connection manager class implementing singleton pattern.
 * Manages MongoDB connection, collection selection, and CRUD operations.
 * 
 * @class DB
 */
class DB {
  /**
   * Creates or returns the singleton DB instance.
   * @constructor
   */
  constructor() {
    if (!instance) {
      instance = this;
      /**
       * MongoDB client instance
       * @type {MongoClient|null}
       */
      this.mongoClient = null;
      
      /**
       * Active database instance
       * @type {Db|null}
       */
      this.db = null;
      
      /**
       * Active collection instance
       * @type {Collection|null}
       */
      this.collection = null;
    }
    return instance;
  }

  /**
   * Establishes connection to MongoDB database.
   * Only connects once due to singleton pattern.
   * 
   * @async
   * @param {string} dbname - Name of the database to connect to
   * @param {string} dbUrl - MongoDB connection URL
   * @returns {Promise<void>}
   * @throws {Error} If connection fails
   * 
   */
  async connect(dbname, dbUrl) {
    if (instance.db) {
      return;
    }
    
    this.mongoClient = new MongoClient(dbUrl, {
      serverApi: {
        version: ServerApiVersion.v1,
        deprecationErrors: true,
      }
    });
    
    await instance.mongoClient.connect();
    instance.db = await instance.mongoClient.db(dbname);
    await instance.mongoClient.db(dbname).command({ ping: 1 });
    console.log('Successfully connected to MongoDB database ' + dbname);
  }

  /**
   * Sets the active collection for database operations.
   * 
   * @async
   * @param {string} collectionName - Name of the collection to use
   * @returns {Promise<void>}
   * 
   */
  async setCollection(collectionName) {
    instance.collection = await instance.db.collection(collectionName);
  }

  /**
   * Inserts multiple documents into the active collection.
   * 
   * @async
   * @param {Array<Object>} docs - Array of documents to insert
   * @returns {Promise<number>} Number of documents inserted
   * @throws {Error} If collection is not set
   * 
   */
  async createMany(docs) {
    if (!instance.collection) {
      throw new Error('Collection not set');
    }
    const result = await instance.collection.insertMany(docs);
    return result.insertedCount;
  }

  /**
   * Finds a single document by country and year.
   * 
   * @async
   * @param {string} country - Country name to search for
   * @param {number|string} year - Year to search for
   * @param {Object} projection - MongoDB projection object specifying which fields to return
   * @returns {Promise<Object|null>} The found document or null if not found
   * 
   */
  async findByCountryYear(country, year, projection) {
    return this.collection.findOne({ country, year: Number(year) }, { projection });
  }

  /**
   * Closes the MongoDB connection.
   * Should be called during graceful shutdown.
   * 
   * @async
   * @returns {Promise<void>}
   * 
   * @example
   * await db.close();
   */
  async close() {
    await instance.mongoClient.close();
    this.db = null;
    this.collection = null;
    console.log('Closed connection to MongoDB database ');
  }
}

/**
 * Singleton database instance
 * @type {DB}
 */
export const db = new DB();