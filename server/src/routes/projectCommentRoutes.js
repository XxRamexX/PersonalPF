import express from 'express';
import {
  getProjectComments,
  createComment,
  approveComment,
  deleteComment,
} from '../controllers/projectCommentController.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = express.Router();

router.get('/:projectId', getProjectComments);
router.post('/:projectId', createComment);
router.put('/:commentId/approve', authenticateToken, approveComment);
router.delete('/:commentId', authenticateToken, deleteComment);

export default router;
