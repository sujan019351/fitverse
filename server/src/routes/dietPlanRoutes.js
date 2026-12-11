import express from 'express';
import {
  getDietPlans,
  generateDietPlan,
  saveDietPlan,
  updateDietPlan,
  getMealReplacements,
  regenerateMealSlot,
  logDietPlanToMeals,
  deleteDietPlan,
} from '../controllers/dietPlanController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getDietPlans);
router.post('/generate', generateDietPlan);
router.post('/replace-options', getMealReplacements);
router.post('/regenerate-slot', regenerateMealSlot);
router.post('/', saveDietPlan);
router.put('/:id', updateDietPlan);
router.post('/:id/log-day', logDietPlanToMeals);
router.delete('/:id', deleteDietPlan);

export default router;
