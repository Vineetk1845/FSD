require('dotenv').config({ quiet: true });

const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const taskRoutes = require('./routes/tasks');
const statsRoutes = require('./routes/stats');
const { requestLogger, notFound, errorHandler } = require('./middleware');

const app = express();

// Parse JSON and traditional form submissions before routes inspect req.body.
app.use(express.json({ limit: '32kb' }));
app.use(express.urlencoded({ extended: true, limit: '32kb' }));
app.use(requestLogger);
// Serve the existing TaskFlow UI without changing its assets or behavior.
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/tasks', taskRoutes);
app.use('/api/stats', statsRoutes);

app.use(notFound);
app.use(errorHandler);

async function connectDatabase() {
  const uri = process.env.MONGO_URI;
  const dbName = process.env.MONGO_DB_NAME;
  if (!uri || !dbName) throw new Error('MONGO_URI and MONGO_DB_NAME must be configured.');
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 10000 });
}

async function startServer() {
  await connectDatabase();
  const port = Number(process.env.PORT) || 5000;
  return app.listen(port, () => console.log(`TaskFlow server listening on port ${port}`));
}

if (require.main === module) {
  startServer().catch((error) => {
    // Do not log connection strings or driver details that may contain secrets.
    console.error(`Unable to start TaskFlow: ${error.name || 'Database connection error'}`);
    process.exitCode = 1;
  });
}

module.exports = { app, connectDatabase, startServer };
