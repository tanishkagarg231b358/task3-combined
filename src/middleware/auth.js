const { verifyAccessToken } = require('../utils/jwt');
const User = require('../models/User');
const logger = require('../utils/logger');

const COOKIE_NAME = 'token';

/**
 * Verifies the JWT from either an httpOnly cookie (browser) or an
 * Authorization: Bearer header (Postman / mobile). On success, attaches
 * req.user. On failure, returns a 401 — never a redirect, so the API
 * stays clean for non-browser clients too.
 */
async function requireAuth(req, res, next) {
  try {
    let token = req.cookies?.[COOKIE_NAME];
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.slice(7);
    }
    if (!token) {
      return res.status(401).json({ success: false, error: 'Not authenticated. Please log in.' });
    }
    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch (err) {
      const message = err.name === 'TokenExpiredError'
        ? 'Session expired. Please log in again.'
        : 'Invalid authentication token.';
      return res.status(401).json({ success: false, error: message });
    }
    const user = await User.findById(payload.sub);
    if (!user) {
      return res.status(401).json({ success: false, error: 'User no longer exists.' });
    }
    req.user = user;
    next();
  } catch (err) {
    logger.error(`Auth middleware error: ${err.message}`);
    res.status(500).json({ success: false, error: 'Authentication check failed.' });
  }
}

module.exports = { requireAuth, COOKIE_NAME };
