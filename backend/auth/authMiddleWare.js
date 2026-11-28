const { ApiError } = require('../utils/apiErrors');
const jwt = require('jsonwebtoken');
// Verify that the request contains a valid JWT
function requireAuth(req, res, next) {
  const authorization = req.header('Authorization');
  const token = authorization?.startsWith('Bearer ')
    ? authorization.slice(7)
    : null;

  if (!token) {
    return next(new ApiError(401, 'No token, authorization denied'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.orgId || !decoded.role) {
      return next(new ApiError(401, 'Invalid token'));
    }

    req.user = decoded;
    next();
  } catch (err) {
    return next(new ApiError(401, 'Token is not valid'));
  }
}

// Check whether the authenticated user has the required role
function requireRole(role) {
  return function (req, res, next) {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required'));
    }

    if (req.user.role !== role) {
      return next(new ApiError(403, 'Access denied'));
    }

    next();
  };
}

// Preserve compatibility with existing route imports
module.exports = requireAuth;
module.exports.requireAuth = requireAuth;
module.exports.requireRole = requireRole;
