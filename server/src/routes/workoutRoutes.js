import express from 'express';
import {
  getExercises,
  getWorkoutPlans,
  getWeeklySchedule,
  generateSchedule,
  toggleScheduledDayComplete,
  toggleScheduledExerciseComplete,
  startWorkout,
  completeWorkout,
  logQuickWorkout,
  getWorkoutHistory,
  updateWorkoutLog,
  deleteWorkoutLog,
} from '../controllers/workoutController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/exercises', getExercises);
router.get('/plans', getWorkoutPlans);
router.get('/schedule', getWeeklySchedule);
router.post('/schedule/generate', generateSchedule);
router.put('/schedule/:id/day/:dayNumber/complete', toggleScheduledDayComplete);
router.put(
  '/schedule/:id/day/:dayNumber/exercise/:exerciseItemId',
  toggleScheduledExerciseComplete
);
router.get('/history', getWorkoutHistory);
router.post('/start', startWorkout);
router.post('/quick', logQuickWorkout);
router.put('/:id/complete', completeWorkout);
router.put('/history/:id', updateWorkoutLog);
router.delete('/history/:id', deleteWorkoutLog);

export default router;
