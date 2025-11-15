require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');
const SimpleCronService = require('./services/simpleCronService');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/testdb';

async function start() {
  await mongoose.connect(MONGO_URI);
  
  // Start simple cron jobs
  SimpleCronService.init();
  
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`API running on :${port}`));
}
start();
