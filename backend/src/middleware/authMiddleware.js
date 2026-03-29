const jwt = require('jsonwebtoken');

/**
 * Middleware to verify JWT token and attach user info to request
 */
function authenticateToken(req, res, next) {
  // Get token from header or cookie
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    // Check cookie as fallback
    const cookieToken = req.cookies?.token;
    if (!cookieToken) {
      return res.status(401).json({ error: 'Access token required' });
    }
    return verifyToken(cookieToken, req, res, next);
  }

  return verifyToken(token, req, res, next);
}

function verifyToken(token, req, res, next) {
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }

    req.user = decoded;
    next();
  });
}

module.exports = { authenticateToken };
