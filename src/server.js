const mongoose = require('mongoose');
const app = require('./app');
const config = require('./config');
const connectDB = require('./config/database');

let server;

const start = async () => {
  await connectDB();

  server = app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`);
    console.log(`Swagger docs: http://localhost:${config.port}/api-docs`);
    console.log(`Environment: ${config.nodeEnv}`);
  });
};

const shutdown = async (signal) => {
  console.log(`\n${signal} received. Shutting down gracefully...`);

  if (server) {
    server.close(() => {
      console.log('HTTP server closed');
    });
  }

  await mongoose.connection.close();
  console.log('MongoDB connection closed');
  process.exit(0);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (err) => {
  console.error('Unhandled rejection:', err.message);
  shutdown('UNHANDLED_REJECTION');
});

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
