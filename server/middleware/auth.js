import { db } from '../data/database.js';

// Middleware to extract user from token
export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    req.user = null;
    return next();
  }
  
  // Simple token parsing: token-{userId}-{timestamp}
  try {
    const parts = token.split('-');
    if (parts.length >= 2 && parts[0] === 'token') {
      const userId = parseInt(parts[1]);
      const user = db.users.getById(userId);
      if (user) {
        req.user = user;
        return next();
      }
    }
  } catch (error) {
    // Invalid token format
  }
  
  req.user = null;
  next();
};

