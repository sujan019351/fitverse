import User from '../models/User.js';
import { calculateFitnessMetrics } from '../utils/fitnessCalculator.js';

export const getProfile = async (req, res) => {
  const metrics = calculateFitnessMetrics({
    age: req.user.age,
    gender: req.user.gender,
    height: req.user.height,
    currentWeight: req.user.currentWeight,
    targetWeight: req.user.targetWeight,
    activityLevel: req.user.activityLevel,
    fitnessGoal: req.user.fitnessGoal,
    workoutDaysPerWeek: req.user.workoutDaysPerWeek || 4,
  });

  res.json({ user: req.user, metrics });
};

export const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      'name',
      'avatar',
      'age',
      'gender',
      'height',
      'currentWeight',
      'targetWeight',
      'activityLevel',
      'fitnessExperience',
      'fitnessGoal',
      'dietaryPreference',
      'workoutDaysPerWeek',
      'workoutSessionMinutes',
      'availableEquipment',
    ];

    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const merged = {
      age: Number(updates.age ?? req.user.age),
      gender: updates.gender ?? req.user.gender,
      height: Number(updates.height ?? req.user.height),
      currentWeight: Number(updates.currentWeight ?? req.user.currentWeight),
      targetWeight: Number(updates.targetWeight ?? req.user.targetWeight),
      activityLevel: updates.activityLevel ?? req.user.activityLevel,
      fitnessGoal: updates.fitnessGoal ?? req.user.fitnessGoal,
      workoutDaysPerWeek: Number(updates.workoutDaysPerWeek ?? req.user.workoutDaysPerWeek ?? 4),
    };

    const metrics = calculateFitnessMetrics(merged);
    Object.assign(updates, {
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
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    res.json({ user, metrics });
  } catch (error) {
    next(error);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    const { notifications, units } = req.body;
    const updates = {};
    if (notifications) updates.notifications = notifications;
    if (units) updates.units = units;

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    res.json({ user });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.matchPassword(currentPassword))) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const previewCalculator = async (req, res) => {
  const {
    age,
    gender,
    height,
    currentWeight,
    targetWeight,
    activityLevel,
    fitnessGoal,
    workoutDaysPerWeek,
  } = req.body;
  const metrics = calculateFitnessMetrics({
    age: Number(age) || 26,
    gender,
    height: Number(height) || 175,
    currentWeight: Number(currentWeight) || 74,
    targetWeight: Number(targetWeight) || 70,
    activityLevel,
    fitnessGoal,
    workoutDaysPerWeek: Number(workoutDaysPerWeek) || 4,
  });
  res.json({ metrics });
};
