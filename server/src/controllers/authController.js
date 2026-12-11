import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ProgressLog from '../models/ProgressLog.js';
import FitnessGoal from '../models/FitnessGoal.js';
import { calculateFitnessMetrics } from '../utils/fitnessCalculator.js';

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const sanitizeUser = (user) => {
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.password;
  return obj;
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      onboardingCompleted: false,
    });

    const token = generateToken(user._id);
    res.status(201).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user._id);
    res.json({
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res) => {
  res.json({ user: req.user });
};

export const completeOnboarding = async (req, res, next) => {
  try {
    const {
      age,
      gender,
      height,
      currentWeight,
      targetWeight,
      activityLevel,
      fitnessExperience,
      fitnessGoal,
      dietaryPreference,
      workoutDaysPerWeek = 4,
      workoutSessionMinutes = 50,
      availableEquipment = 'Full Gym',
    } = req.body;

    const metrics = calculateFitnessMetrics({
      age: Number(age),
      gender: gender || 'male',
      height: Number(height),
      currentWeight: Number(currentWeight),
      targetWeight: Number(targetWeight),
      activityLevel,
      fitnessGoal,
      workoutDaysPerWeek: Number(workoutDaysPerWeek),
    });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        age: Number(age),
        gender: gender || 'male',
        height: Number(height),
        currentWeight: Number(currentWeight),
        targetWeight: Number(targetWeight),
        activityLevel,
        fitnessExperience,
        fitnessGoal,
        dietaryPreference,
        workoutDaysPerWeek: Number(workoutDaysPerWeek),
        workoutSessionMinutes: Number(workoutSessionMinutes),
        availableEquipment,
        onboardingCompleted: true,
        bmi: metrics.bmi,
        bmr: metrics.bmr,
        tdee: metrics.tdee,
        dailyCalorieTarget: metrics.dailyCalorieTarget,
        proteinTarget: metrics.proteinTarget,
        carbsTarget: metrics.carbsTarget,
        fatTarget: metrics.fatTarget,
        fiberTarget: metrics.fiberTarget,
        waterTargetMl: metrics.waterTargetMl,
        stepsTarget: metrics.stepsTarget,
      },
      { new: true, runValidators: true }
    ).select('-password');

    const today = new Date().toISOString().split('T')[0];
    const existingProgress = await ProgressLog.findOne({ user: user._id });
    if (!existingProgress) {
      await ProgressLog.create({
        user: user._id,
        date: today,
        weight: Number(currentWeight),
        bmi: metrics.bmi,
        notes: 'Initial onboarding baseline',
      });
    }

    const existingGoal = await FitnessGoal.findOne({ user: user._id });
    if (!existingGoal) {
      await FitnessGoal.create({
        user: user._id,
        title: `${fitnessGoal} Target`,
        category: fitnessGoal,
        metric: 'Body Weight',
        currentValue: Number(currentWeight),
        targetValue: Number(targetWeight),
        unit: 'kg',
        status: 'active',
      });
    }

    res.json({
      user,
      calculatedMetrics: metrics,
    });
  } catch (error) {
    next(error);
  }
};
