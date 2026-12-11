import DietPlan from '../models/DietPlan.js';
import FoodItem from '../models/FoodItem.js';
import MealLog from '../models/MealLog.js';
import {
  calculatePlanTotals,
  generatePersonalizedDietPlan,
  getReplacementOptionsForMeal,
  regenerateSingleMealSlot,
} from '../services/dietPlannerService.js';
import { calculateFitnessMetrics } from '../utils/fitnessCalculator.js';

export const getDietPlans = async (req, res, next) => {
  try {
    const plans = await DietPlan.find({ user: req.user._id }).sort({ isActive: -1, createdAt: -1 });
    res.json({ plans });
  } catch (error) {
    next(error);
  }
};

export const generateDietPlan = async (req, res, next) => {
  try {
    const {
      fitnessGoal,
      dietaryPreference,
      weight,
      height,
      age,
      gender,
      activityLevel,
      calorieTarget,
      save = false,
      title,
      variantSeed,
    } = req.body || {};
    const allFoods = await FoodItem.find({}).lean();

    const baseUser = req.user.toObject();
    const resolvedGoal = fitnessGoal || baseUser.fitnessGoal;
    const resolvedDiet = dietaryPreference || baseUser.dietaryPreference;
    const computed = calculateFitnessMetrics({
      age: age !== undefined ? Number(age) : baseUser.age,
      gender: gender || baseUser.gender,
      height: height !== undefined ? Number(height) : baseUser.height,
      currentWeight: weight !== undefined ? Number(weight) : baseUser.currentWeight,
      targetWeight: baseUser.targetWeight,
      activityLevel: activityLevel || baseUser.activityLevel,
      fitnessGoal: resolvedGoal,
      workoutDaysPerWeek: baseUser.workoutDaysPerWeek,
    });

    const customCal = calorieTarget ? Number(calorieTarget) : null;
    const finalCalorieTarget = customCal && customCal >= 1000 ? Math.round(customCal) : computed.dailyCalorieTarget;
    const calRatio = finalCalorieTarget / Math.max(computed.dailyCalorieTarget, 1);

    const userConfig = {
      ...baseUser,
      fitnessGoal: resolvedGoal,
      dietaryPreference: resolvedDiet,
      dailyCalorieTarget: finalCalorieTarget,
      proteinTarget: customCal ? Math.round(computed.proteinTarget * calRatio) : computed.proteinTarget,
      carbsTarget: customCal ? Math.round(computed.carbsTarget * calRatio) : computed.carbsTarget,
      fatTarget: customCal ? Math.round(computed.fatTarget * calRatio) : computed.fatTarget,
      fiberTarget: computed.fiberTarget,
    };

    const generated = generatePersonalizedDietPlan(userConfig, allFoods, {
      fitnessGoal: resolvedGoal,
      dietaryPreference: resolvedDiet,
      title,
      variantSeed,
    });

    const effectiveMetrics = {
      ...computed,
      dailyCalorieTarget: userConfig.dailyCalorieTarget,
      proteinTarget: userConfig.proteinTarget,
      carbsTarget: userConfig.carbsTarget,
      fatTarget: userConfig.fatTarget,
    };

    if (save) {
      await DietPlan.updateMany({ user: req.user._id }, { isActive: false });
      const saved = await DietPlan.create({
        user: req.user._id,
        ...generated,
        isActive: true,
      });
      return res.status(201).json({ plan: saved, metrics: effectiveMetrics });
    }

    res.json({ plan: generated, metrics: effectiveMetrics });
  } catch (error) {
    next(error);
  }
};

export const saveDietPlan = async (req, res, next) => {
  try {
    const { title, fitnessGoal, dietaryPreference, targets, meals, isActive = true } = req.body;
    const totals = calculatePlanTotals(meals || {});

    if (isActive) {
      await DietPlan.updateMany({ user: req.user._id }, { isActive: false });
    }

    const plan = await DietPlan.create({
      user: req.user._id,
      title: title || `${fitnessGoal || req.user.fitnessGoal} Custom Diet Plan`,
      fitnessGoal: fitnessGoal || req.user.fitnessGoal,
      dietaryPreference: dietaryPreference || req.user.dietaryPreference,
      targets: targets || {
        calories: req.user.dailyCalorieTarget,
        protein: req.user.proteinTarget,
        carbs: req.user.carbsTarget,
        fats: req.user.fatTarget,
        fiber: req.user.fiberTarget || 30,
      },
      meals,
      totals,
      isActive,
    });

    res.status(201).json({ plan });
  } catch (error) {
    next(error);
  }
};

export const updateDietPlan = async (req, res, next) => {
  try {
    const plan = await DietPlan.findOne({ _id: req.params.id, user: req.user._id });
    if (!plan) {
      return res.status(404).json({ message: 'Diet plan not found' });
    }

    const { title, meals, isActive } = req.body;
    if (title) plan.title = title;
    if (meals) {
      plan.meals = meals;
      plan.totals = calculatePlanTotals(meals);
    }
    if (isActive === true) {
      await DietPlan.updateMany({ user: req.user._id, _id: { $ne: plan._id } }, { isActive: false });
      plan.isActive = true;
    }

    await plan.save();
    res.json({ plan });
  } catch (error) {
    next(error);
  }
};

export const getMealReplacements = async (req, res, next) => {
  try {
    const { slot = 'lunch', currentFoodId, dietaryPreference } = req.body;
    const allFoods = await FoodItem.find({}).lean();
    const userConfig = {
      ...req.user.toObject(),
      dietaryPreference: dietaryPreference || req.user.dietaryPreference,
    };

    const options = getReplacementOptionsForMeal(slot, currentFoodId, userConfig, allFoods);
    res.json({ options });
  } catch (error) {
    next(error);
  }
};

export const regenerateMealSlot = async (req, res, next) => {
  try {
    const { slot, currentFoodIds = [], dietaryPreference, fitnessGoal } = req.body;
    const allFoods = await FoodItem.find({}).lean();
    const userConfig = {
      ...req.user.toObject(),
      dietaryPreference: dietaryPreference || req.user.dietaryPreference,
      fitnessGoal: fitnessGoal || req.user.fitnessGoal,
    };

    const items = regenerateSingleMealSlot(slot, userConfig, allFoods, currentFoodIds);
    res.json({ slot, items });
  } catch (error) {
    next(error);
  }
};

export const logDietPlanToMeals = async (req, res, next) => {
  try {
    const plan = await DietPlan.findOne({ _id: req.params.id, user: req.user._id });
    if (!plan) {
      return res.status(404).json({ message: 'Diet plan not found' });
    }

    const date = req.body.date || new Date().toISOString().split('T')[0];
    const slots = ['breakfast', 'morning_snack', 'lunch', 'evening_snack', 'dinner'];
    const entries = [];

    for (const slot of slots) {
      for (const item of plan.meals[slot] || []) {
        entries.push({
          user: req.user._id,
          foodItem: item.foodItem,
          foodName: item.foodName,
          imageUrl: item.imageUrl || '',
          mealType: slot,
          quantity: item.quantity,
          servingSize: item.servingSize,
          servingGrams: Math.round((item.servingGrams || 100) * (item.quantity || 1)),
          calories: item.calories,
          protein: item.protein,
          carbs: item.carbs,
          fats: item.fats,
          fiber: item.fiber || 0,
          date,
        });
      }
    }

    if (entries.length > 0) {
      await MealLog.insertMany(entries);
    }

    res.status(201).json({ loggedCount: entries.length, date });
  } catch (error) {
    next(error);
  }
};

export const deleteDietPlan = async (req, res, next) => {
  try {
    const deleted = await DietPlan.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ message: 'Diet plan not found' });
    }
    res.json({ message: 'Diet plan deleted' });
  } catch (error) {
    next(error);
  }
};
