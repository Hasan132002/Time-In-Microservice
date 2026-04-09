const jwt = require('jsonwebtoken');
const config = require('../config');
const { User, LeaveBalance } = require('../models');
const AppError = require('../utils/AppError');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
};

const register = async ({ email, password, name, role }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('Email already registered', 409);
  }

  const user = await User.create({ email, password, name, role });

  await LeaveBalance.create({
    user: user._id,
    totalDays: config.defaultLeaveBalance,
    usedDays: 0,
    year: new Date().getFullYear(),
  });

  const token = generateToken(user._id);
  return { user, token };
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = generateToken(user._id);
  return { user: user.toJSON(), token };
};

module.exports = { register, login };
