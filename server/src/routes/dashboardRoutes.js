import express from 'express';
import { getDashboardData, getSmartRecommendations } from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getDashboardData);
router.get('/recommendations', protect, getSmartRecommendations);

export default router;
