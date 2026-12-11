import FitnessGoal from '../models/FitnessGoal.js';

export const getGoals = async (req, res, next) => {
  try {
    const goals = await FitnessGoal.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ goals });
  } catch (error) {
    next(error);
  }
};

export const createGoal = async (req, res, next) => {
  try {
    const { title, category, metric, currentValue, targetValue, unit, deadline } = req.body;
    const goal = await FitnessGoal.create({
      user: req.user._id,
      title,
      category,
      metric: metric || 'Target',
      currentValue: Number(currentValue || 0),
      targetValue: Number(targetValue),
      unit: unit || 'kg',
      deadline: deadline || undefined,
      status: 'active',
    });
    res.status(201).json({ goal });
  } catch (error) {
    next(error);
  }
};

export const updateGoal = async (req, res, next) => {
  try {
    const goal = await FitnessGoal.findOne({ _id: req.params.id, user: req.user._id });
    if (!goal) {
      return res.status(404).json({ message: 'Fitness goal not found' });
    }

    const fields = ['title', 'category', 'metric', 'currentValue', 'targetValue', 'unit', 'deadline', 'status'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) {
        goal[f] = req.body[f];
      }
    });

    await goal.save();
    res.json({ goal });
  } catch (error) {
    next(error);
  }
};

export const deleteGoal = async (req, res, next) => {
  try {
    const deleted = await FitnessGoal.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ message: 'Fitness goal not found' });
    }
    res.json({ message: 'Goal deleted' });
  } catch (error) {
    next(error);
  }
};
