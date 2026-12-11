import express from 'express';
import { getWaterByDate, addWaterEntry, resetWaterLog } from '../controllers/waterController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getWaterByDate);
router.post('/', addWaterEntry);
router.post('/reset', resetWaterLog);

export default router;
