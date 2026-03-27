const Attendance = require('../models/Attendance');
const User = require('../models/User');

const getTodayDate = () => new Date().toISOString().split('T')[0];

// @desc    Check In
// @route   POST /api/attendance/checkin
// @access  Staff
const checkIn = async (req, res, next) => {
  try {
    const today = getTodayDate();

    // Check if already checked in today
    const existing = await Attendance.findOne({ user: req.user._id, date: today });

    if (existing) {
      if (existing.status === 'checked-in') {
        return res.status(400).json({
          success: false,
          message: 'You have already checked in today. Please check out first.',
        });
      }
      if (existing.status === 'checked-out') {
        return res.status(400).json({
          success: false,
          message: 'You have already completed your attendance for today.',
        });
      }
    }

    const attendance = await Attendance.create({
      user: req.user._id,
      date: today,
      checkIn: new Date(),
      status: 'checked-in',
    });

    await attendance.populate('user', 'name email role');

    res.status(201).json({
      success: true,
      message: 'Checked in successfully',
      attendance,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Check Out
// @route   POST /api/attendance/checkout
// @access  Staff
const checkOut = async (req, res, next) => {
  try {
    const today = getTodayDate();

    const attendance = await Attendance.findOne({ user: req.user._id, date: today });

    if (!attendance) {
      return res.status(400).json({
        success: false,
        message: 'You have not checked in today.',
      });
    }

    if (attendance.status === 'checked-out') {
      return res.status(400).json({
        success: false,
        message: 'You have already checked out today.',
      });
    }

    attendance.checkOut = new Date();
    attendance.status = 'checked-out';
    await attendance.save();

    await attendance.populate('user', 'name email role');

    res.json({
      success: true,
      message: 'Checked out successfully',
      attendance,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get today's attendance status for logged-in user
// @route   GET /api/attendance/today
// @access  Staff
const getTodayStatus = async (req, res, next) => {
  try {
    const today = getTodayDate();
    const attendance = await Attendance.findOne({ user: req.user._id, date: today });

    res.json({
      success: true,
      attendance: attendance || null,
      status: attendance ? attendance.status : 'not-checked-in',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get attendance history
// @route   GET /api/attendance
// @access  Admin/Manager: all staff, Staff: own only
const getAttendance = async (req, res, next) => {
  try {
    const { userId, startDate, endDate, page = 1, limit = 20 } = req.query;

    let query = {};

    // Staff can only see their own
    if (req.user.role === 'staff') {
      query.user = req.user._id;
    } else if (userId) {
      // Admin/Manager filtered by userId
      if (req.user.role === 'manager') {
        const targetUser = await User.findById(userId);
        if (!targetUser || targetUser.role !== 'staff') {
          return res.status(403).json({ success: false, message: 'Managers can only view staff attendance' });
        }
      }
      query.user = userId;
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = startDate;
      if (endDate) query.date.$lte = endDate;
    }

    const skip = (page - 1) * limit;
    const total = await Attendance.countDocuments(query);

    const attendance = await Attendance.find(query)
      .populate('user', 'name email role department')
      .sort({ date: -1, checkIn: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      count: attendance.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      attendance,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get attendance summary/report
// @route   GET /api/attendance/report
// @access  Admin, Manager
const getAttendanceReport = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    let userQuery = {};
    if (req.user.role === 'manager') userQuery.role = 'staff';

    const users = await User.find(userQuery).select('name email role department');

    const dateFilter = {};
    if (startDate) dateFilter.$gte = startDate;
    if (endDate) dateFilter.$lte = endDate;

    const report = await Promise.all(
      users.map(async (user) => {
        const query = { user: user._id };
        if (Object.keys(dateFilter).length) query.date = dateFilter;

        const records = await Attendance.find(query);
        const totalDays = records.length;
        const completedDays = records.filter((r) => r.status === 'checked-out').length;
        const totalHours = records.reduce((sum, r) => sum + (r.totalHours || 0), 0);

        return {
          user: { _id: user._id, name: user.name, email: user.email, role: user.role, department: user.department },
          totalDays,
          completedDays,
          totalHours: Math.round(totalHours * 100) / 100,
        };
      })
    );

    res.json({ success: true, report });
  } catch (error) {
    next(error);
  }
};

module.exports = { checkIn, checkOut, getTodayStatus, getAttendance, getAttendanceReport };
