import express from 'express';
import {
  getAllTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from '../controllers/testimonialController.js';
import { authenticateToken } from '../middlewares/auth.js';
import { uploadImage } from '../middlewares/upload.js';

const router = express.Router();

router.get('/', getAllTestimonials);
router.post('/', authenticateToken, uploadImage, createTestimonial);
router.put('/:id', authenticateToken, uploadImage, updateTestimonial);
router.delete('/:id', authenticateToken, deleteTestimonial);

export default router;
