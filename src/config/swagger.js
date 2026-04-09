const swaggerJsdoc = require('swagger-jsdoc');
const config = require('./index');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Time-Off Microservice API',
      version: '1.0.0',
      description: 'A production-quality RESTful API for managing employee time-off requests',
    },
    servers: [
      {
        url: `http://localhost:${config.port}`,
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            email: { type: 'string', format: 'email' },
            name: { type: 'string' },
            role: { type: 'string', enum: ['employee', 'manager', 'admin'] },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        TimeOffRequest: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            user: { type: 'string' },
            startDate: { type: 'string', format: 'date' },
            endDate: { type: 'string', format: 'date' },
            reason: { type: 'string' },
            type: { type: 'string', enum: ['vacation', 'sick', 'personal', 'other'] },
            status: { type: 'string', enum: ['pending', 'approved', 'rejected', 'cancelled'] },
            numberOfDays: { type: 'integer' },
            reviewedBy: { type: 'string', nullable: true },
            reviewedAt: { type: 'string', format: 'date-time', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        LeaveBalance: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            user: { type: 'string' },
            totalDays: { type: 'integer' },
            usedDays: { type: 'integer' },
            remainingDays: { type: 'integer' },
            year: { type: 'integer' },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
