// class based on provided code from /lectures/08_2_express_with_mongo.html
import { MongoClient, ServerApiVersion } from 'mongodb';
import process from 'node:process';


// Load .env file if it exists and not in test environment like CI/CD
// Only by doing this can I avoid the CI/CD error due to missing .env file
// NODE_ENV is defined to test in my .yml file
try {
  if (process.env.NODE_ENV !== 'test') {
    process.loadEnvFile('./.env');
  }
} catch {
  // Ignore missing .env file which prevents a CI/CD crash 
}

const dbUrl = process.env.ATLAS_URI_DEV;

//holds the singleton
let instance = null;

class DB {
  constructor(){
    //instance is the singleton, defined in outer scope
    if (!instance){
      instance = this;
      this.mongoClient = null;
      this.db = null;
      this.collection = null;
    }
    return instance;
  }
  //method to connect, only done once
  async connect(dbname) {
    if (instance.db){
      return;
    }
    //initialize the mongoClient
    this.mongoClient = new MongoClient(dbUrl, {
      ssl: true,
      tlsAllowInvalidCertificates: process.env.NODE_ENV === 'test',
      serverApi: {
        version: ServerApiVersion.v1,
        deprecationErrors: true,
      }
    });
    //connect
    await instance.mongoClient.connect();
    instance.db = await instance.mongoClient.db(dbname);
    // Send a ping to confirm a successful connection
    await instance.mongoClient.db(dbname).command({ ping: 1 });
    console.log('Successfully connected to MongoDB database ' + dbname);
  }
  //set the collection desired
  async setCollection(collectionName) {
    instance.collection = await instance.db.collection(collectionName);
  }
  //create many documents
  async createMany(docs) {
    if (!instance.collection) {
      throw new Error('Collection not set');
    }
    const result = await instance.collection.insertMany(docs);
    return result.insertedCount;
  }
  // find a document based on country and year
  // return based on desired projection
  async findByCountryYear(country, year, projection) {
    return this.collection.findOne({ country, year: Number(year) }, { projection });
  }

  //close the connection when gracefully shutting down
  async close() {
    await instance.mongoClient.close();
    this.db = null;
    this.collection = null;
    console.log('Closed connection to MongoDB database ');
  }
}

export const db = new DB();
