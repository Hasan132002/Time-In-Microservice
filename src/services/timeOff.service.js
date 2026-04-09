const mongoose = require('mongoose');
const { TimeOffRequest, LeaveBalance } = require('../models');
const AppError = require('../utils/AppError');
const { calculateBusinessDays, isDateInPast } = require('../utils/dateHelpers');

const createRequest = async (userId, { startDate, endDate, reason, type }) => {
  if (isDateInPast(startDate)) {
    throw new AppError('Cannot request time off for past dates', 400);
  }

  const numberOfDays = calculateBusinessDays(startDate, endDate);
  if (numberOfDays === 0) {
    throw new AppError('Selected dates contain no business days', 400);
  }

  const balance = await LeaveBalance.findOne({
    user: userId,
    year: new Date(startDate).getFullYear(),
  });

  if (!balance) {
    throw new AppError('Leave balance not found', 404);
  }

  if (numberOfDays > balance.remainingDays) {
    throw new AppError(
      `Insufficient leave balance. Requested: ${numberOfDays}, Available: ${balance.remainingDays}`,
      400
    );
  }

  const overlap = await TimeOffRequest.findOne({
    user: userId,
    status: { $in: ['pending', 'approved'] },
    $or: [
      { startDate: { $lte: new Date(endDate) }, endDate: { $gte: new Date(startDate) } },
    ],
  });

  if (overlap) {
    throw new AppError('Overlapping time-off request exists', 409);
  }

  const request = await TimeOffRequest.create({
    user: userId,
    startDate: new Date(startDate),
    endDate: new Date(endDate),
    reason,
    type,
    numberOfDays,
  });

  return request;
};

const approveRequest = async (requestId, reviewerId) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const request = await TimeOffRequest.findById(requestId).session(session);
    if (!request) {
      throw new AppError('Time-off request not found', 404);
    }

    if (request.status !== 'pending') {
      throw new AppError(`Cannot approve a request with status: ${request.status}`, 400);
    }

    const balance = await LeaveBalance.findOneAndUpdate(
      {
        user: request.user,
        year: new Date(request.startDate).getFullYear(),
        $expr: { $gte: [{ $subtract: ['$totalDays', { $add: ['$usedDays', request.numberOfDays] }] }, 0] },
      },
      { $inc: { usedDays: request.numberOfDays } },
      { returnDocument: 'after', session }
    );

    if (!balance) {
      throw new AppError('Insufficient leave balance to approve this request', 400);
    }

    request.status = 'approved';
    request.reviewedBy = reviewerId;
    request.reviewedAt = new Date();
    await request.save({ session });

    await session.commitTransaction();
    return request;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

const rejectRequest = async (requestId, reviewerId) => {
  const request = await TimeOffRequest.findById(requestId);
  if (!request) {
    throw new AppError('Time-off request not found', 404);
  }

  if (request.status !== 'pending') {
    throw new AppError(`Cannot reject a request with status: ${request.status}`, 400);
  }

  request.status = 'rejected';
  request.reviewedBy = reviewerId;
  request.reviewedAt = new Date();
  await request.save();

  return request;
};

const cancelRequest = async (requestId, userId) => {
  const request = await TimeOffRequest.findById(requestId);
  if (!request) {
    throw new AppError('Time-off request not found', 404);
  }

  if (request.user.toString() !== userId.toString()) {
    throw new AppError('You can only cancel your own requests', 403);
  }

  if (request.status === 'cancelled') {
    throw new AppError('Request is already cancelled', 400);
  }

  if (request.status === 'approved') {
    const session = await mongoose.startSession();
    try {
      session.startTransaction();

      await LeaveBalance.findOneAndUpdate(
        { user: userId, year: new Date(request.startDate).getFullYear() },
        { $inc: { usedDays: -request.numberOfDays } },
        { session }
      );

      request.status = 'cancelled';
      await request.save({ session });

      await session.commitTransaction();
      return request;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  request.status = 'cancelled';
  await request.save();
  return request;
};

const getUserRequests = async (userId, { page = 1, limit = 10, status } = {}) => {
  const query = { user: userId };
  if (status) query.status = status;

  const skip = (page - 1) * limit;

  const [requests, total] = await Promise.all([
    TimeOffRequest.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('reviewedBy', 'name email'),
    TimeOffRequest.countDocuments(query),
  ]);

  return {
    requests,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

const getBalance = async (userId) => {
  const year = new Date().getFullYear();
  const balance = await LeaveBalance.findOne({ user: userId, year });

  if (!balance) {
    throw new AppError('Leave balance not found for this user', 404);
  }

  return balance;
};

module.exports = {
  createRequest,
  approveRequest,
  rejectRequest,
  cancelRequest,
  getUserRequests,
  getBalance,
};
