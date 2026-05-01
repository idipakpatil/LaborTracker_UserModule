const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: Date,
      required: [true, 'Please provide a date'],
    },
    status: {
      type: String,
      enum: ['Full Day', 'Half Day', 'Night Shift', 'Day-Night', 'Absent'],
      required: [true, 'Please provide attendance status'],
      default: 'Full Day',
    },
    note: {
      type: String,
      default: null,
      maxlength: 500,
    },
    salary: {
      type: Number,
      default: 0,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Create unique index for user and date combination
attendanceSchema.index({ user: 1, date: 1 }, { unique: true, sparse: true });

// Pre-save to ensure one attendance per day per user
attendanceSchema.pre('save', async function (next) {
  if (this.isNew) {
    const startOfDay = new Date(this.date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(this.date);
    endOfDay.setHours(23, 59, 59, 999);

    const existingAttendance = await mongoose.models.Attendance.findOne({
      user: this.user,
      date: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
    });

    if (existingAttendance) {
      throw new Error(
        'Attendance for this date already exists. You can only mark attendance once per day.'
      );
    }
  }
  next();
});

module.exports = mongoose.model('Attendance', attendanceSchema);
