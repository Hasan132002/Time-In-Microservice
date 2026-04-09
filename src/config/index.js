require('dotenv').config();

const config = {
  port: parseInt(process.env.PORT, 10) || 3000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/timeoff-service',
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  defaultLeaveBalance: parseInt(process.env.DEFAULT_LEAVE_BALANCE, 10) || 20,
  nodeEnv: process.env.NODE_ENV || 'development',
};

if (!config.jwtSecret && config.nodeEnv === 'production') {
  throw new Error('JWT_SECRET environment variable is required in production');
}

if (!config.jwtSecret) {
  config.jwtSecret = 'dev-only-secret-do-not-use-in-production';
}

module.exports = config;
