const jwt = require('jsonwebtoken');
const ACCESS_TOKEN_EXPIRY = process.env.JWT_EXPIRES_IN || '15m';

function getSecret() {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error('JWT_SECRET is not defined in environment variables');
  return s;
}

function signAccessToken(userId) {
  return jwt.sign({ sub: userId.toString() }, getSecret(), { expiresIn: ACCESS_TOKEN_EXPIRY });
}

function verifyAccessToken(token) {
  return jwt.verify(token, getSecret());
}

module.exports = { signAccessToken, verifyAccessToken, ACCESS_TOKEN_EXPIRY };
