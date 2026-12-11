import MealLog from '../models/MealLog.js';
import FoodItem from '../models/FoodItem.js';

export const getMealsByDate = async (req, res, next) => {
  try {
    const date = req.query.date || new Date().toISOString().split('T')[0];
    const meals = await MealLog.find({ user: req.user._id, date }).sort({ createdAt: 1 });

    const totals = meals.reduce(
      (acc, m) => ({
        calories: Math.round(acc.calories + (m.calories || 0)),
        protein: Number((acc.protein + (m.protein || 0)).toFixed(1)),
        carbs: Number((acc.carbs + (m.carbs || 0)).toFixed(1)),
        fats: Number((acc.fats + (m.fats || 0)).toFixed(1)),
        fiber: Number((acc.fiber + (m.fiber || 0)).toFixed(1)),
      }),
      { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 }
    );

    const grouped = {
      breakfast: meals.filter((m) => m.mealType === 'breakfast'),
      morning_snack: meals.filter((m) => m.mealType === 'morning_snack'),
      lunch: meals.filter((m) => m.mealType === 'lunch'),
      evening_snack: meals.filter((m) => m.mealType === 'evening_snack' || m.mealType === 'snacks'),
      dinner: meals.filter((m) => m.mealType === 'dinner'),
      snacks: meals.filter((m) => m.mealType === 'snacks'),
    };

    res.json({
      date,
      meals,
      grouped,
      totals,
      targets: {
        calories: req.user.dailyCalorieTarget,
        protein: req.user.proteinTarget,
        carbs: req.user.carbsTarget,
        fats: req.user.fatTarget,
        fiber: req.user.fiberTarget || 30,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const addMeal = async (req, res, next) => {
  try {
    const {
      foodItemId,
      foodName,
      mealType,
      quantity = 1,
      customGrams,
      date,
      calories,
      protein,
      carbs,
      fats,
      fiber,
      servingSize,
    } = req.body;

    const targetDate = date || new Date().toISOString().split('T')[0];
    const qty = Number(quantity) || 1;

    let mealPayload = {
      user: req.user._id,
      mealType,
      quantity: qty,
      date: targetDate,
    };

    if (foodItemId) {
      const food = await FoodItem.findById(foodItemId);
      if (!food) {
        return res.status(404).json({ message: 'Selected food item not found' });
      }
      const baseGrams = food.servingGrams || 100;
      const scaleFactor =
        customGrams && Number(customGrams) > 0 ? Number(customGrams) / baseGrams : qty;

      mealPayload = {
        ...mealPayload,
        foodItem: food._id,
        foodName: food.name,
        imageUrl: food.imageUrl || '',
        quantity: customGrams && Number(customGrams) > 0 ? Number((Number(customGrams) / baseGrams).toFixed(2)) : qty,
        servingSize: customGrams ? `${customGrams}g` : food.servingSize,
        servingGrams: customGrams ? Number(customGrams) : Math.round(baseGrams * qty),
        calories: Math.round(food.calories * scaleFactor),
        protein: Number((food.protein * scaleFactor).toFixed(1)),
        carbs: Number((food.carbs * scaleFactor).toFixed(1)),
        fats: Number((food.fats * scaleFactor).toFixed(1)),
        fiber: Number(((food.fiber || 0) * scaleFactor).toFixed(1)),
        sugar: Number(((food.sugar || 0) * scaleFactor).toFixed(1)),
        saturatedFat: Number(((food.saturatedFat || 0) * scaleFactor).toFixed(1)),
      };
    } else {
      mealPayload = {
        ...mealPayload,
        foodName: foodName || 'Custom Meal',
        servingSize: servingSize || '1 serving',
        calories: Math.round(Number(calories || 0) * qty),
        protein: Number((Number(protein || 0) * qty).toFixed(1)),
        carbs: Number((Number(carbs || 0) * qty).toFixed(1)),
        fats: Number((Number(fats || 0) * qty).toFixed(1)),
        fiber: Number((Number(fiber || 0) * qty).toFixed(1)),
      };
    }

    const meal = await MealLog.create(mealPayload);
    res.status(201).json({ meal });
  } catch (error) {
    next(error);
  }
};

export const getMealHistory = async (req, res, next) => {
  try {
    const days = Math.min(60, Math.max(1, Number(req.query.days) || 14));
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - (days - 1));
    const cutoffStr = cutoff.toISOString().split('T')[0];

    const meals = await MealLog.find({
      user: req.user._id,
      date: { $gte: cutoffStr },
    }).sort({ date: -1, createdAt: -1 });

    const byDate = {};
    for (const m of meals) {
      if (!byDate[m.date]) {
        byDate[m.date] = {
          date: m.date,
          totals: { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 },
          meals: [],
        };
      }
      byDate[m.date].meals.push(m);
      byDate[m.date].totals.calories = Math.round(byDate[m.date].totals.calories + (m.calories || 0));
      byDate[m.date].totals.protein = Number((byDate[m.date].totals.protein + (m.protein || 0)).toFixed(1));
      byDate[m.date].totals.carbs = Number((byDate[m.date].totals.carbs + (m.carbs || 0)).toFixed(1));
      byDate[m.date].totals.fats = Number((byDate[m.date].totals.fats + (m.fats || 0)).toFixed(1));
      byDate[m.date].totals.fiber = Number((byDate[m.date].totals.fiber + (m.fiber || 0)).toFixed(1));
    }

    res.json({
      days,
      history: Object.values(byDate).sort((a, b) => b.date.localeCompare(a.date)),
    });
  } catch (error) {
    next(error);
  }
};

export const updateMeal = async (req, res, next) => {
  try {
    const meal = await MealLog.findOne({ _id: req.params.id, user: req.user._id });
    if (!meal) {
      return res.status(404).json({ message: 'Meal entry not found' });
    }

    const { quantity, customGrams, mealType, date, foodName, servingSize, calories, protein, carbs, fats, fiber } = req.body;

    if (customGrams !== undefined && Number(customGrams) > 0 && meal.foodItem) {
      const food = await FoodItem.findById(meal.foodItem);
      if (food) {
        const baseGrams = food.servingGrams || 100;
        const gramsVal = Number(customGrams);
        const factor = gramsVal / baseGrams;
        meal.quantity = Number(factor.toFixed(2));
        meal.servingGrams = Math.round(gramsVal);
        meal.servingSize = `${Math.round(gramsVal)}g`;
        meal.calories = Math.round(food.calories * factor);
        meal.protein = Number((food.protein * factor).toFixed(1));
        meal.carbs = Number((food.carbs * factor).toFixed(1));
        meal.fats = Number((food.fats * factor).toFixed(1));
        meal.fiber = Number(((food.fiber || 0) * factor).toFixed(1));
      }
    } else if (quantity !== undefined && Number(quantity) > 0) {
      const newQty = Number(quantity);
      if (meal.foodItem) {
        const food = await FoodItem.findById(meal.foodItem);
        if (food) {
          meal.servingGrams = Math.round((food.servingGrams || 100) * newQty);
          meal.servingSize = food.servingSize;
          meal.calories = Math.round(food.calories * newQty);
          meal.protein = Number((food.protein * newQty).toFixed(1));
          meal.carbs = Number((food.carbs * newQty).toFixed(1));
          meal.fats = Number((food.fats * newQty).toFixed(1));
          meal.fiber = Number(((food.fiber || 0) * newQty).toFixed(1));
        }
      } else {
        const ratio = newQty / (meal.quantity || 1);
        meal.calories = Math.round(meal.calories * ratio);
        meal.protein = Number((meal.protein * ratio).toFixed(1));
        meal.carbs = Number((meal.carbs * ratio).toFixed(1));
        meal.fats = Number((meal.fats * ratio).toFixed(1));
        meal.fiber = Number(((meal.fiber || 0) * ratio).toFixed(1));
      }
      meal.quantity = newQty;
    }

    if (mealType) meal.mealType = mealType;
    if (date) meal.date = date;
    if (foodName) meal.foodName = foodName;
    if (servingSize && !meal.foodItem) meal.servingSize = servingSize;
    if (calories !== undefined && !meal.foodItem) meal.calories = Number(calories);
    if (protein !== undefined && !meal.foodItem) meal.protein = Number(protein);
    if (carbs !== undefined && !meal.foodItem) meal.carbs = Number(carbs);
    if (fats !== undefined && !meal.foodItem) meal.fats = Number(fats);
    if (fiber !== undefined && !meal.foodItem) meal.fiber = Number(fiber);

    await meal.save();
    res.json({ meal });
  } catch (error) {
    next(error);
  }
};

export const deleteMeal = async (req, res, next) => {
  try {
    const deleted = await MealLog.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ message: 'Meal entry not found' });
    }
    res.json({ message: 'Meal entry deleted' });
  } catch (error) {
    next(error);
  }
};
