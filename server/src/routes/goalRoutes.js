import express from 'express';
import { body } from 'express-validator';
import { getGoals, createGoal, updateGoal, deleteGoal } from '../controllers/goalController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getGoals);
router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Goal title is required'),
    body('targetValue').isNumeric().withMessage('Target value is required'),
    validateRequest,
  ],
  createGoal
);
router.put('/:id', updateGoal);
router.delete('/:id', deleteGoal);

export default router;
