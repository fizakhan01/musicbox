const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

exports.protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new AppError('Please log in to continue', 401);
  const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET); // errors -> errorHandler
  const user = await User.findById(payload.id);
  if (!user) throw new AppError('This account no longer exists', 401);
  req.user = user;
  next();
});

// RBAC: authorize('admin')
exports.authorize = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : next(new AppError('You do not have permission to do that', 403));
