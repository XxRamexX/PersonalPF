import express from 'express';
import {
  getAllSkills,
  createSkill,
  updateSkill,
  deleteSkill,
} from '../controllers/skillController.js';
import { authenticateToken } from '../middlewares/auth.js';
import skillNotifier from '../utils/skillNotifier.js';

const router = express.Router();

router.get('/', getAllSkills);
// SSE stream for real-time updates
router.get('/stream', (req, res) => {
  skillNotifier.addClient(res);
});
router.post('/', authenticateToken, createSkill);
router.put('/:id', authenticateToken, updateSkill);
router.delete('/:id', authenticateToken, deleteSkill);

export default router;
