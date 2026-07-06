const User = require('../models/User');
const { signAccessToken } = require('../utils/jwt');
const { COOKIE_NAME } = require('../middleware/auth');
const logger = require('../utils/logger');

const asyncHandler = fn => (req, res, next) => fn(req, res, next).catch(next);

function cookieOptions() {
  return {
    httpOnly: true,   // JS cannot read this cookie — mitigates XSS token theft
    secure: process.env.NODE_ENV === 'production',   // HTTPS only in production
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', // CSRF mitigation
    maxAge: 15 * 60 * 1000, // matches JWT_EXPIRES_IN default of 15m
    path: '/',
  };
}

/** POST /api/auth/signup */
const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email: email?.toLowerCase().trim() });
  if (existing) {
    return res.status(409).json({ success: false, error: 'An account with this email already exists.' });
  }

  const user = await User.create({ name, email, password });
  const token = signAccessToken(user._id);
  res.cookie(COOKIE_NAME, token, cookieOptions());

  logger.info(`New user signed up: ${user.email}`);
  res.status(201).json({ success: true, data: { user } });
});

/** POST /api/auth/login */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, error: 'Email and password are required.' });
  }

  // select('+password') explicitly because the field has select:false on the schema
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

  // Identical error for "no such user" and "wrong password" — prevents email enumeration
  const badCreds = () => res.status(401).json({ success: false, error: 'Invalid email or password.' });

  if (!user) return badCreds();
  const isMatch = await user.comparePassword(password);
  if (!isMatch) return badCreds();

  const token = signAccessToken(user._id);
  res.cookie(COOKIE_NAME, token, cookieOptions());

  logger.info(`User logged in: ${user.email}`);
  res.status(200).json({ success: true, data: { user } });
});

/** POST /api/auth/logout */
const logout = asyncHandler(async (req, res) => {
  res.clearCookie(COOKIE_NAME, { ...cookieOptions(), maxAge: 0 });
  res.status(200).json({ success: true, data: {} });
});

/** GET /api/auth/me — protected by requireAuth, which attaches req.user */
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, data: { user: req.user } });
});

module.exports = { signup, login, logout, getMe };
