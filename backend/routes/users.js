const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        dayRate: user.dayRate,
        nightRate: user.nightRate,
        halfDayRate: user.halfDayRate,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching profile.',
    });
  }
});

// @route   PUT /api/users/update-profile
// @desc    Update user profile
// @access  Private
router.put(
  '/update-profile',
  [body('fullName', 'Full name is required').trim().notEmpty()],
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
      const { fullName } = req.body;
      const user = await User.findById(req.userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found.',
        });
      }

      user.fullName = fullName;
      await user.save();

      res.status(200).json({
        success: true,
        message: 'Profile updated successfully!',
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          dayRate: user.dayRate,
          nightRate: user.nightRate,
          halfDayRate: user.halfDayRate,
        },
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: 'Error updating profile.',
      });
    }
  }
);

// @route   PUT /api/users/update-salary
// @desc    Update salary rates
// @access  Private
router.put(
  '/update-salary',
  [
    body('dayRate', 'Day rate must be a valid number').isFloat({ min: 0 }),
    body('nightRate', 'Night rate must be a valid number').isFloat({
      min: 0,
    }),
    body('halfDayRate', 'Half day rate must be a valid number').isFloat({
      min: 0,
    }),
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
      const { dayRate, nightRate, halfDayRate } = req.body;
      const user = await User.findById(req.userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found.',
        });
      }

      user.dayRate = dayRate;
      user.nightRate = nightRate;
      user.halfDayRate = halfDayRate;
      await user.save();

      res.status(200).json({
        success: true,
        message: 'Salary rates updated successfully!',
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          dayRate: user.dayRate,
          nightRate: user.nightRate,
          halfDayRate: user.halfDayRate,
        },
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: 'Error updating salary rates.',
      });
    }
  }
);

module.exports = router;
