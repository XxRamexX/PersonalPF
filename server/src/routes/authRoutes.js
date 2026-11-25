import express from 'express';
import { login, initializeAdmin, verifyToken, seedData } from '../controllers/authController.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = express.Router();

router.post('/initialize', initializeAdmin);
router.post('/login', login);
router.get('/verify', authenticateToken, verifyToken);
router.post('/seed', authenticateToken, seedData);

export default router;
