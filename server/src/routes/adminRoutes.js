import express from 'express';
import {
  getAdminStats,
  getUsers,
  updateUserRole,
  deleteUser,
  createFood,
  updateFood,
  deleteFood,
  createExercise,
  updateExercise,
  deleteExercise,
  createWorkoutPlan,
  updateWorkoutPlan,
  deleteWorkoutPlan,
} from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, adminOnly);

router.get('/stats', getAdminStats);
router.get('/users', getUsers);
router.put('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);

router.post('/foods', createFood);
router.put('/foods/:id', updateFood);
router.delete('/foods/:id', deleteFood);

router.post('/exercises', createExercise);
router.put('/exercises/:id', updateExercise);
router.delete('/exercises/:id', deleteExercise);

router.post('/plans', createWorkoutPlan);
router.put('/plans/:id', updateWorkoutPlan);
router.delete('/plans/:id', deleteWorkoutPlan);

export default router;
