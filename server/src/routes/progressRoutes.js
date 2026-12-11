import express from 'express';
import { body } from 'express-validator';
import {
  getProgressLogs,
  getProgressAnalytics,
  addProgressLog,
  deleteProgressLog,
} from '../controllers/progressController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getProgressLogs);
router.get('/analytics', getProgressAnalytics);
router.post(
  '/',
  [
    body('weight').isFloat({ min: 20, max: 350 }).withMessage('Valid weight (kg) is required'),
    validateRequest,
  ],
  addProgressLog
);
router.delete('/:id', deleteProgressLog);

export default router;
