const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { signAccess, signRefresh } = require('../utils/tokens');

// What we send to the frontend (never the password or refresh token)
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role, bio: u.bio });

// Creates both tokens and stores the refresh token on the user
const issueTokens = async (user) => {
  const accessToken = signAccess(user._id);
  const refreshToken = signRefresh(user._id);
  user.refreshToken = refreshToken;
  await user.save();
  return { accessToken, refreshToken };
};

// POST /api/auth/register   body: { name, email, password, role? }
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  // Anyone can pick reader or author. Admin can only be set by another admin.
  const safeRole = ['reader', 'author'].includes(role) ? role : 'reader';

  const user = await User.create({ name, email, password, role: safeRole });
  const tokens = await issueTokens(user);
  res.status(201).json({ success: true, user: publicUser(user), ...tokens });
});

// POST /api/auth/login   body: { email, password }
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new AppError('Email and password are required', 400);

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.matchPassword(password))) throw new AppError('Invalid email or password', 401);

  const tokens = await issueTokens(user);
  res.json({ success: true, user: publicUser(user), ...tokens });
});

// POST /api/auth/refresh   body: { refreshToken }
exports.refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw new AppError('Refresh token required', 400);

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  const user = await User.findById(decoded.id).select('+refreshToken');
  if (!user || user.refreshToken !== refreshToken) throw new AppError('Refresh token no longer valid', 401);

  const tokens = await issueTokens(user); // old refresh token is replaced
  res.json({ success: true, ...tokens });
});

// POST /api/auth/logout
exports.logout = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $unset: { refreshToken: 1 } });
  res.json({ success: true, message: 'Logged out' });
});

// GET /api/auth/me
exports.me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: publicUser(req.user) });
});

// PUT /api/auth/me   body: { name?, bio? }
exports.updateMe = asyncHandler(async (req, res) => {
  const updates = {};
  if (req.body.name !== undefined) updates.name = req.body.name;
  if (req.body.bio !== undefined) updates.bio = req.body.bio;
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  res.json({ success: true, user: publicUser(user) });
});

// PUT /api/auth/password   body: { currentPassword, newPassword }
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) throw new AppError('Both passwords are required', 400);
  if (newPassword.length < 6) throw new AppError('New password must be at least 6 characters', 400);

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword))) throw new AppError('Current password is incorrect', 400);

  user.password = newPassword; // hashed by the pre-save hook, saved inside issueTokens
  const tokens = await issueTokens(user);
  res.json({ success: true, message: 'Password updated', ...tokens });
});