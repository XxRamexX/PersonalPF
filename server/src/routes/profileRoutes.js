import express from 'express';
import {
  getProfile,
  updateProfile,
  uploadProfilePicture,
  uploadCV,
} from '../controllers/profileController.js';
import { authenticateToken } from '../middlewares/auth.js';
import { uploadImage, uploadPDF } from '../middlewares/upload.js';

const router = express.Router();

router.get('/', getProfile);
router.put('/', authenticateToken, updateProfile);
router.post('/picture', authenticateToken, uploadImage, uploadProfilePicture);
router.post('/cv', authenticateToken, uploadPDF, uploadCV);

export default router;
