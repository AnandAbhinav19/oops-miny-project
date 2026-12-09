require('dotenv').config();

const app = require('./app');
const { connectDatabase } = require('./config/database');

const port = Number(process.env.PORT) || 4000;

async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('Set JWT_SECRET to a unique random value with at least 32 characters.');
  }
  await connectDatabase();
  app.listen(port, '0.0.0.0', () => console.log(`Side by Side API listening on port ${port}.`));
}

if (require.main === module) {
  start().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}

module.exports = { app, start };
