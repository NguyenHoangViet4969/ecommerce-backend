'use strict';

import mongoose from 'mongoose';
import countConnect from '../helpers/check.connect.js';
import config from '../configs/config.mongodb.js';

const { db: { host, name, port } } = config;
const connectString = `mongodb://${host}:${port}/${name}`;
console.log(`conectString:`,connectString);

class Database {
  constructor() {
    this.connect()
  }
  //connect to db
  connect(type = 'mongodb') {
    if(1 === 1) {
      mongoose.set('debug', true);
      mongoose.set('debug', { color: true });
    }
    mongoose
      .connect(connectString, {
        maxPoolSize: 50,
      })
      .then( _ => {
        console.log('Connected to MongoDB Pro', countConnect());
      })
      .catch( err => {
        console.log('Error Connect!');
      })
  }

  static getInstance() {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }
}
const instanceMongodb = Database.getInstance();
export default instanceMongodb;
