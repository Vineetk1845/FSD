// Write/read/delete a single generated record only in a dedicated test database.
// This intentionally never connects to MONGO_DB_NAME (the application's database).
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const Todo = require('../models/Todo');

async function main() {
  let created;
  const testDb = `${process.env.MONGO_DB_NAME || 'taskflow'}_assignment6_test`;
  try {
    if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not configured.');
    await mongoose.connect(process.env.MONGO_URI, { dbName: testDb, serverSelectionTimeoutMS: 10000 });
    created = await Todo.create({ task: `Atlas persistence check ${new Date().toISOString()}`, category: 'Automated Test' });
    const stored = await Todo.findById(created._id);
    if (!stored || stored.task !== created.task) throw new Error('Atlas read-back did not match the inserted test record.');
    const deleted = await Todo.findByIdAndDelete(created._id);
    if (!deleted) throw new Error('Atlas test record cleanup failed.');
    console.log(`Atlas connection, persistence read-back, and cleanup passed in isolated database ${testDb}.`);
  } finally {
    if (created && mongoose.connection.readyState === 1) await Todo.findByIdAndDelete(created._id).catch(() => {});
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error(`Atlas isolated persistence check failed (${error.name || 'connection error'}).`);
  process.exitCode = 1;
});
