'use strict'

import mongoose from 'mongoose';
import os from 'os'
import process from 'process';

const _SECONDS = 5000;

//count connect
const countConnect = () => {
  const numConnection = mongoose.connections.length;
  console.log(`numConnection: ${numConnection}`);
}

//check over load
const checkOverload = () => {
  setInterval( () => {
    const numConnection = mongoose.connections.length;
    const numCores = os.cpus().length; //số cores của laptop
    const memoryUsage = process.memoryUsage().rss;
    //Example maximuns number of connections based on number of cores(giả sử 1 core chịu dc 5 connection)
    const maxConnections = numCores * 5;

    console.log(`Active Connections:${numConnection}`);
    console.log(`Memory usage:: ${memoryUsage /1024 / 1024} MB`);
    

    if (numConnection > maxConnections) {
      console.log('Connection overload detected!');
    }

  },_SECONDS) // Monitor  every 5 seconds
}

export default  countConnect;
export  {checkOverload};