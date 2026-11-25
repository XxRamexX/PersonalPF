import express from 'express';
import {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} from '../controllers/projectController.js';
import { authenticateToken } from '../middlewares/auth.js';
import { uploadImage } from '../middlewares/upload.js';

const router = express.Router();

router.get('/', getAllProjects);
router.get('/:id', getProjectById);
router.post('/', authenticateToken, uploadImage, createProject);
router.put('/:id', authenticateToken, uploadImage, updateProject);
router.delete('/:id', authenticateToken, deleteProject);

export default router;
