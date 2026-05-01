const express = require('express');
const { body, validationResult } = require('express-validator');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Helper function to calculate salary based on status
const calculateSalary = (status, user) => {
  switch (status) {
    case 'Full Day':
      return user.dayRate;
    case 'Half Day':
      return user.halfDayRate;
    case 'Night Shift':
      return user.nightRate;
    case 'Day-Night':
      return user.dayRate + user.nightRate;
    case 'Absent':
      return 0;
    default:
      return 0;
  }
};

// @route   POST /api/attendance/mark
// @desc    Mark attendance for a date
// @access  Private
router.post(
  '/mark',
  [
    body('date', 'Date is required').isISO8601(),
    body('status', 'Valid status is required').isIn([
      'Full Day',
      'Half Day',
      'Night Shift',
      'Day-Night',
      'Absent',
    ]),
  ],
  authMiddleware,
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    try {
      const { date, status, note } = req.body;
      const userId = req.userId;

      // Parse and validate date
      const attendanceDate = new Date(date);
      const startOfDay = new Date(attendanceDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(attendanceDate);
      endOfDay.setHours(23, 59, 59, 999);

      // Check if attendance already exists for this date
      const existingAttendance = await Attendance.findOne({
        user: userId,
        date: {
          $gte: startOfDay,
          $lte: endOfDay,
        },
      });

      if (existingAttendance) {
        return res.status(400).json({
          success: false,
          message:
            'Attendance already marked for this date. You can only mark attendance once per day.',
        });
      }

      // Get user to calculate salary
      const user = await User.findById(userId);
      const salary = calculateSalary(status, user);

      // Create attendance record
      const attendance = new Attendance({
        user: userId,
        date: attendanceDate,
        status,
        note: note || null,
        salary,
      });

      await attendance.save();

      res.status(201).json({
        success: true,
        message: 'Attendance marked successfully!',
        attendance: {
          id: attendance._id,
          date: attendance.date,
          status: attendance.status,
          note: attendance.note,
          salary: attendance.salary,
        },
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: 'Error marking attendance.',
      });
    }
  }
);

// @route   GET /api/attendance/month/:year/:month
// @desc    Get attendance for a specific month
// @access  Private
router.get('/month/:year/:month', authMiddleware, async (req, res) => {
  try {
    const { year, month } = req.params;
    const userId = req.userId;

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    const attendance = await Attendance.find({
      user: userId,
      date: {
        $gte: startDate,
        $lte: endDate,
      },
    }).sort({ date: 1 });

    res.status(200).json({
      success: true,
      attendance,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching attendance.',
    });
  }
});

// @route   GET /api/attendance/date/:date
// @desc    Get attendance for a specific date
// @access  Private
router.get('/date/:date', authMiddleware, async (req, res) => {
  try {
    const { date } = req.params;
    const userId = req.userId;

    const attendanceDate = new Date(date);
    const startOfDay = new Date(attendanceDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(attendanceDate);
    endOfDay.setHours(23, 59, 59, 999);

    const attendance = await Attendance.findOne({
      user: userId,
      date: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
    });

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'No attendance record found for this date.',
        attendance: null,
      });
    }

    res.status(200).json({
      success: true,
      attendance,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching attendance.',
    });
  }
});

// @route   GET /api/attendance/summary/:year/:month
// @desc    Get attendance summary for a month with salary calculation
// @access  Private
router.get('/summary/:year/:month', authMiddleware, async (req, res) => {
  try {
    const { year, month } = req.params;
    const userId = req.userId;

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    const attendance = await Attendance.find({
      user: userId,
      date: {
        $gte: startDate,
        $lte: endDate,
      },
    });

    // Calculate summary
    const summary = {
      totalFullDays: 0,
      totalHalfDays: 0,
      totalNightShifts: 0,
      totalDayNight: 0,
      totalAbsent: 0,
      totalSalary: 0,
    };

    attendance.forEach((record) => {
      switch (record.status) {
        case 'Full Day':
          summary.totalFullDays++;
          break;
        case 'Half Day':
          summary.totalHalfDays++;
          break;
        case 'Night Shift':
          summary.totalNightShifts++;
          break;
        case 'Day-Night':
          summary.totalDayNight++;
          break;
        case 'Absent':
          summary.totalAbsent++;
          break;
      }
      summary.totalSalary += record.salary;
    });

    res.status(200).json({
      success: true,
      summary,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching summary.',
    });
  }
});

// @route   PUT /api/attendance/update/:id
// @desc    Update attendance record
// @access  Private
router.put(
  '/update/:id',
  [
    body('status', 'Valid status is required').isIn([
      'Full Day',
      'Half Day',
      'Night Shift',
      'Day-Night',
      'Absent',
    ]),
  ],
  authMiddleware,
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    try {
      const { id } = req.params;
      const { status, note } = req.body;
      const userId = req.userId;

      const attendance = await Attendance.findById(id);

      if (!attendance) {
        return res.status(404).json({
          success: false,
          message: 'Attendance record not found.',
        });
      }

      // Check if user owns this record
      if (attendance.user.toString() !== userId) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to update this record.',
        });
      }

      // Get user to recalculate salary
      const user = await User.findById(userId);
      const salary = calculateSalary(status, user);

      attendance.status = status;
      attendance.note = note || null;
      attendance.salary = salary;

      await attendance.save();

      res.status(200).json({
        success: true,
        message: 'Attendance updated successfully!',
        attendance,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: 'Error updating attendance.',
      });
    }
  }
);

module.exports = router;
