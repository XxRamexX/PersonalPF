import express from 'express';
import {
  getAllCertificates,
  createCertificate,
  updateCertificate,
  deleteCertificate,
} from '../controllers/certificateController.js';
import { authenticateToken } from '../middlewares/auth.js';
import { uploadPDF } from '../middlewares/upload.js';
import certificateNotifier from '../utils/certificateNotifier.js';

const router = express.Router();

router.get('/', getAllCertificates);
router.get('/stream', (req, res) => {
  certificateNotifier.addClient(res);
});
router.post('/', authenticateToken, uploadPDF, createCertificate);
router.put('/:id', authenticateToken, uploadPDF, updateCertificate);
router.delete('/:id', authenticateToken, deleteCertificate);

export default router;
