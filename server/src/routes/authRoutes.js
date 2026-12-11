import express from 'express';
import { body } from 'express-validator';
import { register, login, getMe, completeOnboarding } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    validateRequest,
  ],
  register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
    validateRequest,
  ],
  login
);

router.get('/me', protect, getMe);

router.put(
  '/onboarding',
  protect,
  [
    body('age').isInt({ min: 13, max: 110 }).withMessage('Valid age (13-110) is required'),
    body('height').isFloat({ min: 100, max: 250 }).withMessage('Valid height (cm) is required'),
    body('currentWeight').isFloat({ min: 25, max: 300 }).withMessage('Valid current weight (kg) is required'),
    body('targetWeight').isFloat({ min: 25, max: 300 }).withMessage('Valid target weight (kg) is required'),
    validateRequest,
  ],
  completeOnboarding
);

export default router;
