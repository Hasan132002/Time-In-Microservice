const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryReplSet } = require('mongodb-memory-server');
const app = require('../src/app');
const { User, LeaveBalance, TimeOffRequest } = require('../src/models');

let replSet;
let employeeToken;
let managerToken;
let employeeId;

beforeAll(async () => {
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(replSet.getUri());
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  await replSet.stop();
});

beforeEach(async () => {
  await User.deleteMany({});
  await LeaveBalance.deleteMany({});
  await TimeOffRequest.deleteMany({});

  const empRes = await request(app).post('/api/auth/register').send({
    email: 'employee@example.com',
    password: 'password123',
    name: 'Employee User',
    role: 'employee',
  });
  employeeToken = empRes.body.data.token;
  employeeId = empRes.body.data.user._id;

  const mgrRes = await request(app).post('/api/auth/register').send({
    email: 'manager@example.com',
    password: 'password123',
    name: 'Manager User',
    role: 'manager',
  });
  managerToken = mgrRes.body.data.token;
});

const futureDate = (daysFromNow) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  let day = date.getDay();
  if (day === 0) date.setDate(date.getDate() + 1);
  if (day === 6) date.setDate(date.getDate() + 2);
  return date.toISOString().split('T')[0];
};

describe('Time-Off Endpoints', () => {
  describe('POST /api/time-off/request', () => {
    it('should create a time-off request', async () => {
      const res = await request(app)
        .post('/api/time-off/request')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          startDate: futureDate(10),
          endDate: futureDate(12),
          reason: 'Vacation',
          type: 'vacation',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('pending');
    });

    it('should reject unauthenticated request', async () => {
      const res = await request(app).post('/api/time-off/request').send({
        startDate: futureDate(10),
        endDate: futureDate(12),
      });

      expect(res.status).toBe(401);
    });

    it('should reject past dates', async () => {
      const res = await request(app)
        .post('/api/time-off/request')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          startDate: '2020-01-01',
          endDate: '2020-01-03',
        });

      expect(res.status).toBe(400);
    });

    it('should reject end date before start date', async () => {
      const res = await request(app)
        .post('/api/time-off/request')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          startDate: futureDate(15),
          endDate: futureDate(10),
        });

      expect(res.status).toBe(400);
    });

    it('should reject overlapping requests', async () => {
      await request(app)
        .post('/api/time-off/request')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          startDate: futureDate(10),
          endDate: futureDate(14),
          type: 'vacation',
        });

      const res = await request(app)
        .post('/api/time-off/request')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          startDate: futureDate(12),
          endDate: futureDate(16),
          type: 'vacation',
        });

      expect(res.status).toBe(409);
    });

    it('should reject when balance is exceeded', async () => {
      await LeaveBalance.findOneAndUpdate(
        { user: employeeId },
        { usedDays: 19 }
      );

      const res = await request(app)
        .post('/api/time-off/request')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          startDate: futureDate(10),
          endDate: futureDate(14),
          type: 'vacation',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/insufficient/i);
    });
  });

  describe('PATCH /api/time-off/:id/approve', () => {
    let requestId;

    beforeEach(async () => {
      const res = await request(app)
        .post('/api/time-off/request')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          startDate: futureDate(10),
          endDate: futureDate(12),
          type: 'vacation',
        });
      requestId = res.body.data._id;
    });

    it('should approve a pending request (manager)', async () => {
      const res = await request(app)
        .patch(`/api/time-off/${requestId}/approve`)
        .set('Authorization', `Bearer ${managerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('approved');
    });

    it('should deduct balance on approval', async () => {
      const beforeBalance = await LeaveBalance.findOne({ user: employeeId });
      const beforeUsed = beforeBalance.usedDays;

      await request(app)
        .patch(`/api/time-off/${requestId}/approve`)
        .set('Authorization', `Bearer ${managerToken}`);

      const afterBalance = await LeaveBalance.findOne({ user: employeeId });
      expect(afterBalance.usedDays).toBeGreaterThan(beforeUsed);
    });

    it('should reject approval by employee', async () => {
      const res = await request(app)
        .patch(`/api/time-off/${requestId}/approve`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(403);
    });
  });

  describe('PATCH /api/time-off/:id/reject', () => {
    it('should reject a pending request', async () => {
      const createRes = await request(app)
        .post('/api/time-off/request')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          startDate: futureDate(20),
          endDate: futureDate(22),
          type: 'vacation',
        });

      const res = await request(app)
        .patch(`/api/time-off/${createRes.body.data._id}/reject`)
        .set('Authorization', `Bearer ${managerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('rejected');
    });
  });

  describe('DELETE /api/time-off/:id/cancel', () => {
    it('should cancel own pending request', async () => {
      const createRes = await request(app)
        .post('/api/time-off/request')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          startDate: futureDate(25),
          endDate: futureDate(27),
          type: 'vacation',
        });

      const res = await request(app)
        .delete(`/api/time-off/${createRes.body.data._id}/cancel`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('cancelled');
    });

    it('should restore balance when cancelling approved request', async () => {
      const createRes = await request(app)
        .post('/api/time-off/request')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          startDate: futureDate(30),
          endDate: futureDate(32),
          type: 'vacation',
        });

      await request(app)
        .patch(`/api/time-off/${createRes.body.data._id}/approve`)
        .set('Authorization', `Bearer ${managerToken}`);

      const balanceBefore = await LeaveBalance.findOne({ user: employeeId });

      await request(app)
        .delete(`/api/time-off/${createRes.body.data._id}/cancel`)
        .set('Authorization', `Bearer ${employeeToken}`);

      const balanceAfter = await LeaveBalance.findOne({ user: employeeId });
      expect(balanceAfter.usedDays).toBeLessThan(balanceBefore.usedDays);
    });
  });

  describe('GET /api/time-off/user/:userId', () => {
    it('should return user requests', async () => {
      await request(app)
        .post('/api/time-off/request')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          startDate: futureDate(40),
          endDate: futureDate(42),
          type: 'vacation',
        });

      const res = await request(app)
        .get(`/api/time-off/user/${employeeId}`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.requests).toHaveLength(1);
      expect(res.body.data.pagination).toBeDefined();
    });
  });

  describe('GET /api/time-off/balance/:userId', () => {
    it('should return leave balance', async () => {
      const res = await request(app)
        .get(`/api/time-off/balance/${employeeId}`)
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.totalDays).toBe(20);
      expect(res.body.data.usedDays).toBe(0);
      expect(res.body.data.remainingDays).toBe(20);
    });
  });
});
