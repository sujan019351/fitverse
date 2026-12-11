import express from 'express';
import { body } from 'express-validator';
import { getMealsByDate, getMealHistory, addMeal, updateMeal, deleteMeal } from '../controllers/mealController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getMealsByDate);
router.get('/history', getMealHistory);
router.post(
  '/',
  [
    body('mealType')
      .isIn(['breakfast', 'morning_snack', 'lunch', 'evening_snack', 'dinner', 'snacks'])
      .withMessage('Invalid meal type'),
    validateRequest,
  ],
  addMeal
);
router.put('/:id', updateMeal);
router.delete('/:id', deleteMeal);

export default router;
