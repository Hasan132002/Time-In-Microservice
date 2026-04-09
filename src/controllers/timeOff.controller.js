const timeOffService = require('../services/timeOff.service');
const { sendSuccess } = require('../utils/response');

const createRequest = async (req, res, next) => {
  try {
    const request = await timeOffService.createRequest(req.user._id, req.body);
    sendSuccess(res, request, 201);
  } catch (error) {
    next(error);
  }
};

const approveRequest = async (req, res, next) => {
  try {
    const request = await timeOffService.approveRequest(req.params.id, req.user._id);
    sendSuccess(res, request);
  } catch (error) {
    next(error);
  }
};

const rejectRequest = async (req, res, next) => {
  try {
    const request = await timeOffService.rejectRequest(req.params.id, req.user._id);
    sendSuccess(res, request);
  } catch (error) {
    next(error);
  }
};

const cancelRequest = async (req, res, next) => {
  try {
    const request = await timeOffService.cancelRequest(req.params.id, req.user._id);
    sendSuccess(res, request);
  } catch (error) {
    next(error);
  }
};

const getUserRequests = async (req, res, next) => {
  try {
    const { page, limit, status } = req.query;
    const result = await timeOffService.getUserRequests(req.params.userId, {
      page: parseInt(page, 10) || 1,
      limit: parseInt(limit, 10) || 10,
      status,
    });
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
};

const getBalance = async (req, res, next) => {
  try {
    const balance = await timeOffService.getBalance(req.params.userId);
    sendSuccess(res, balance);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRequest,
  approveRequest,
  rejectRequest,
  cancelRequest,
  getUserRequests,
  getBalance,
};
