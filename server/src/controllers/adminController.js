import User from '../models/User.js';
import FoodItem from '../models/FoodItem.js';
import Exercise from '../models/Exercise.js';
import WorkoutPlan from '../models/WorkoutPlan.js';
import WorkoutLog from '../models/WorkoutLog.js';
import MealLog from '../models/MealLog.js';

export const getAdminStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalFoods,
      totalExercises,
      totalPlans,
      totalWorkoutsLogged,
      totalMealsLogged,
      recentUsers,
      goalDistribution,
    ] = await Promise.all([
      User.countDocuments({}),
      FoodItem.countDocuments({}),
      Exercise.countDocuments({}),
      WorkoutPlan.countDocuments({}),
      WorkoutLog.countDocuments({ status: 'completed' }),
      MealLog.countDocuments({}),
      User.find({}).select('-password').sort({ createdAt: -1 }).limit(6),
      User.aggregate([
        { $group: { _id: '$fitnessGoal', count: { $sum: 1 } } },
        { $project: { goal: '$_id', count: 1, _id: 0 } },
      ]),
    ]);

    res.json({
      stats: {
        totalUsers,
        totalFoods,
        totalExercises,
        totalPlans,
        totalWorkoutsLogged,
        totalMealsLogged,
      },
      recentUsers,
      goalDistribution,
    });
  } catch (error) {
    next(error);
  }
};

export const getUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    next(error);
  }
};

export const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot delete your own admin account' });
    }
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (error) {
    next(error);
  }
};

// Food Management
export const createFood = async (req, res, next) => {
  try {
    const food = await FoodItem.create(req.body);
    res.status(201).json({ food });
  } catch (error) {
    next(error);
  }
};

export const updateFood = async (req, res, next) => {
  try {
    const food = await FoodItem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!food) return res.status(404).json({ message: 'Food item not found' });
    res.json({ food });
  } catch (error) {
    next(error);
  }
};

export const deleteFood = async (req, res, next) => {
  try {
    const deleted = await FoodItem.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Food item not found' });
    res.json({ message: 'Food item deleted' });
  } catch (error) {
    next(error);
  }
};

// Exercise Management
export const createExercise = async (req, res, next) => {
  try {
    const exercise = await Exercise.create(req.body);
    res.status(201).json({ exercise });
  } catch (error) {
    next(error);
  }
};

export const updateExercise = async (req, res, next) => {
  try {
    const exercise = await Exercise.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!exercise) return res.status(404).json({ message: 'Exercise not found' });
    res.json({ exercise });
  } catch (error) {
    next(error);
  }
};

export const deleteExercise = async (req, res, next) => {
  try {
    const deleted = await Exercise.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Exercise not found' });
    res.json({ message: 'Exercise deleted' });
  } catch (error) {
    next(error);
  }
};

// Workout Plan Management
export const createWorkoutPlan = async (req, res, next) => {
  try {
    const plan = await WorkoutPlan.create(req.body);
    const populated = await plan.populate('exercises.exercise');
    res.status(201).json({ plan: populated });
  } catch (error) {
    next(error);
  }
};

export const updateWorkoutPlan = async (req, res, next) => {
  try {
    const plan = await WorkoutPlan.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('exercises.exercise');
    if (!plan) return res.status(404).json({ message: 'Workout plan not found' });
    res.json({ plan });
  } catch (error) {
    next(error);
  }
};

export const deleteWorkoutPlan = async (req, res, next) => {
  try {
    const deleted = await WorkoutPlan.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Workout plan not found' });
    res.json({ message: 'Workout plan deleted' });
  } catch (error) {
    next(error);
  }
};
