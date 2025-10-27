import { MongoClient } from 'mongodb';
import process from 'node:process';
process.loadEnvFile();
const dbUrl = process.env.ATLAS_URI;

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
  async connect(dbname, collName) {
    if (instance.db){
      return;
    }
    //initialize the mongoClient
    this.mongoClient = new MongoClient(dbUrl, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      }
    });
    //connect
    await instance.mongoClient.connect();
    instance.db = await instance.mongoClient.db(dbname);
    // Send a ping to confirm a successful connection
    await instance.mongoClient.db(dbName).command({ ping: 1 });
    console.log('Successfully connected to MongoDB database ' + dbname);
  }
  //close the connection when gracefully shutting down
  async close() {
    await instance.mongoClient.close();
    this.db = null;
    this.collection = null;
    console.log('Closed connection to MongoDB database ' + dbname);
  }
}

export const db = new DB();