import jwt from 'jwt-simple';
import { JWT_SECRET } from '../config/constants.js';

export const authenticateToken = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    console.log('authHeader:', authHeader);
    console.log('token:', token);

    if (!token) {
      return res.status(401).json({ message: 'Access token required' });
    }

    const decoded = jwt.decode(token, JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (error) {
    console.error('❌ Token error:', error);
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

export const generateToken = (adminId) => {
  return jwt.encode(
    {
      adminId,
      iat: Math.floor(Date.now() / 1000),
    },
    JWT_SECRET
  );
};
