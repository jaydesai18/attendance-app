const express = require('express');
const { body } = require('express-validator');
const { getUsers, getUser, updateUser, deleteUser } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

const updateValidation = [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('email').optional().isEmail().withMessage('Please provide a valid email'),
  body('role').optional().isIn(['admin', 'manager', 'staff']).withMessage('Invalid role'),
];

router.use(protect);

router.get('/', authorize('admin', 'manager'), getUsers);
router.get('/:id', getUser);
router.put('/:id', updateValidation, updateUser);
router.delete('/:id', authorize('admin'), deleteUser);

module.exports = router;
