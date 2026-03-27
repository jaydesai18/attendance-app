const { validationResult } = require('express-validator');
const User = require('../models/User');

// @desc    Get all users
// @route   GET /api/users
// @access  Admin (all), Manager (staff only)
const getUsers = async (req, res, next) => {
  try {
    let query = {};

    if (req.user.role === 'manager') {
      query.role = 'staff';
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });

    res.json({ success: true, count: users.length, users });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Admin, Manager (staff only), Staff (own profile)
const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Staff can only view their own profile
    if (req.user.role === 'staff' && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Manager can only view staff profiles
    if (req.user.role === 'manager' && user.role !== 'staff' && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ success: false, message: 'Managers can only view staff profiles' });
    }

    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Admin (all fields), Manager (staff, no role change), Staff (own profile only)
const updateUser = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    let user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Staff can only update their own profile
    if (req.user.role === 'staff' && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ success: false, message: 'You can only update your own profile' });
    }

    // Manager restrictions
    if (req.user.role === 'manager') {
      if (user.role !== 'staff' && req.user._id.toString() !== req.params.id) {
        return res.status(403).json({ success: false, message: 'Managers can only update staff profiles' });
      }
      // Cannot change role
      if (req.body.role) {
        return res.status(403).json({ success: false, message: 'Managers cannot change user roles' });
      }
    }

    // Staff cannot change their own role
    if (req.user.role === 'staff' && req.body.role) {
      return res.status(403).json({ success: false, message: 'You cannot change your own role' });
    }

    const allowedFields = ['name', 'department', 'phone'];
    if (req.user.role === 'admin') allowedFields.push('role', 'isActive', 'email');

    const updateData = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updateData[field] = req.body[field];
    });

    // Handle password update separately
    if (req.body.password && (req.user.role === 'admin' || req.user._id.toString() === req.params.id)) {
      const bcrypt = require('bcryptjs');
      const salt = await bcrypt.genSalt(12);
      updateData.password = await bcrypt.hash(req.body.password, salt);
    }

    user = await User.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).select('-password');

    res.json({ success: true, message: 'User updated successfully', user });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Admin only
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own account' });
    }

    await user.deleteOne();

    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUsers, getUser, updateUser, deleteUser };
