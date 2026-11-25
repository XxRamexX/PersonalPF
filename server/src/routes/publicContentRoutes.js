import express from 'express';
import publicContentNotifier from '../utils/publicContentNotifier.js';

const router = express.Router();

router.get('/stream', (req, res) => {
  publicContentNotifier.addClient(res);
});

export default router;
