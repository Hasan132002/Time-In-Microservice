const mongoose = require('mongoose');

const timeOffRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    reason: {
      type: String,
      trim: true,
      default: '',
    },
    type: {
      type: String,
      enum: ['vacation', 'sick', 'personal', 'other'],
      default: 'vacation',
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled'],
      default: 'pending',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    numberOfDays: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

timeOffRequestSchema.index({ user: 1, status: 1 });
timeOffRequestSchema.index({ startDate: 1, endDate: 1 });

module.exports = mongoose.model('TimeOffRequest', timeOffRequestSchema);
