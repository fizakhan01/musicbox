const jwt = require('jsonwebtoken');
const crypto = require('crypto');
exports.signAccessToken = (id) => jwt.sign({ id }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
exports.signRefreshToken = (id) => jwt.sign({ id, jti: crypto.randomUUID() }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
exports.hashToken = (t) => crypto.createHash('sha256').update(t).digest('hex');
