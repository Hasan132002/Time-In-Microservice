const mongoose = require('mongoose');

const leaveBalanceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    totalDays: {
      type: Number,
      required: true,
      default: 20,
    },
    usedDays: {
      type: Number,
      required: true,
      default: 0,
    },
    year: {
      type: Number,
      required: true,
      default: () => new Date().getFullYear(),
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

leaveBalanceSchema.virtual('remainingDays').get(function () {
  return this.totalDays - this.usedDays;
});

leaveBalanceSchema.index({ user: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('LeaveBalance', leaveBalanceSchema);
