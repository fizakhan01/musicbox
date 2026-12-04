const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { signAccessToken, signRefreshToken, hashToken } = require('../utils/tokens');

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role, likedTracks: u.likedTracks || [] });

const issueTokens = async (user, res, status = 200) => {
  const accessToken = signAccessToken(user._id);
  const refreshToken = signRefreshToken(user._id);
  user.refreshToken = hashToken(refreshToken); // only a hash is stored
  await user.save({ validateBeforeSave: false });
  res.status(status).json({ accessToken, refreshToken, user: publicUser(user) });
};

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  // role is never taken from the request: public sign-ups are always listeners
  const user = await User.create({ name, email, password });
  await issueTokens(user, res, 201);
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new AppError('Email and password are required', 400);
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) throw new AppError('Incorrect email or password', 401);
  await issueTokens(user, res);
});

exports.refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw new AppError('Refresh token is required', 400);
  let payload;
  try { payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET); }
  catch { throw new AppError('Invalid or expired refresh token', 401); }
  const user = await User.findById(payload.id).select('+refreshToken');
  if (!user || user.refreshToken !== hashToken(refreshToken)) throw new AppError('Refresh token has been revoked', 401);
  await issueTokens(user, res); // rotation: old token stops working
});

exports.logout = asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $unset: { refreshToken: 1 } });
  res.json({ message: 'Logged out' });
});

exports.me = (req, res) => res.json({ user: publicUser(req.user) });
