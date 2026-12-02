const mongoose = require('mongoose');

// Cache the connection promise so serverless invocations (and warm
// instances) reuse one connection instead of opening a new one each time.
let connectionPromise = null;

const connectDB = () => {
  if (mongoose.connection.readyState === 1) return Promise.resolve(mongoose.connection);
  if (connectionPromise) return connectionPromise;

  connectionPromise = (async () => {
    const mongoUri = "mongodb+srv://kunikakadecha1012_db_user:YOUR_PASSWORD@cluster0.52jkqgm.mongodb.net/mydatabase?retryWrites=true&w=majority;"
    if (mongoUri) {
      await mongoose.connect(mongoUri);
      console.log('🍃 MongoDB connected via MONGODB_URI');
      return mongoose.connection;
    }

    // In-memory DB is for local development only. It cannot run on serverless hosts.
    if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
      throw new Error('MONGODB_URI is not set. Add it in your hosting environment variables.');
    }
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
    console.log('🍃 MongoDB Memory Server started successfully');
    return mongoose.connection;
  })().catch((err) => {
    connectionPromise = null; // allow retry on next request
    throw err;
  });

  return connectionPromise;
};

module.exports = connectDB;
