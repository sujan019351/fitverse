import mongoose from 'mongoose';
import FoodItem from '../models/FoodItem.js';
import MealLog from '../models/MealLog.js';
import { computeSmartFoodRecommendations } from '../services/dietPlannerService.js';
import { getUsdaFoodById, searchUsdaFoods } from '../services/usdaService.js';

export const searchFoods = async (req, res, next) => {
  try {
    const { search, category, diet, indianOnly } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      if (category === 'Indian Food') {
        filter.$or = [{ category: 'Indian Food' }, { isIndianFood: true }];
      } else {
        filter.category = category;
      }
    }

    if (indianOnly === 'true') {
      filter.isIndianFood = true;
    }

    if (diet === 'vegetarian') {
      filter.isVegetarian = true;
    } else if (diet === 'vegan') {
      filter.isVegan = true;
    } else if (diet === 'eggetarian') {
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [{ isVegetarian: true }, { isEggetarian: true }, { category: 'Eggs' }],
      });
    }

    if (search && search.trim()) {
      const q = search.trim();
      const searchCond = [
        { name: { $regex: q, $options: 'i' } },
        { varietyGroup: { $regex: q, $options: 'i' } },
        { tags: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } },
      ];
      if (filter.$or) {
        filter.$and = filter.$and || [];
        filter.$and.push({ $or: filter.$or }, { $or: searchCond });
        delete filter.$or;
      } else {
        filter.$or = searchCond;
      }
    }

    const foods = await FoodItem.find(filter).sort({ name: 1 });
    res.json({ foods });
  } catch (error) {
    next(error);
  }
};

export const autocompleteFoods = async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) {
      return res.json({ suggestions: [], varieties: [] });
    }

    const foods = await FoodItem.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { varietyGroup: { $regex: q, $options: 'i' } },
        { tags: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } },
      ],
    })
      .select('name varietyGroup category imageUrl calories protein servingSize')
      .sort({ name: 1 })
      .limit(10)
      .lean();

    const varietySet = [...new Set(foods.map((f) => f.varietyGroup).filter(Boolean))];
    res.json({ suggestions: foods, varieties: varietySet });
  } catch (error) {
    next(error);
  }
};

export const getFoodById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid food ID' });
    }

    const food = await FoodItem.findById(id).lean();
    if (!food) {
      return res.status(404).json({ message: 'Food item not found' });
    }

    // Fetch related varieties (e.g., all Egg varieties when viewing Boiled Egg)
    let varieties = [];
    if (food.varietyGroup) {
      varieties = await FoodItem.find({
        _id: { $ne: food._id },
        $or: [
          { varietyGroup: food.varietyGroup },
          { name: { $regex: food.varietyGroup, $options: 'i' } },
        ],
      })
        .limit(6)
        .lean();
    }

    res.json({ food, varieties });
  } catch (error) {
    next(error);
  }
};

export const getRecommendedFoods = async (req, res, next) => {
  try {
    const date = req.query.date || new Date().toISOString().split('T')[0];
    const [todayMeals, allFoods] = await Promise.all([
      MealLog.find({ user: req.user._id, date }),
      FoodItem.find({}).lean(),
    ]);

    const consumed = todayMeals.reduce(
      (acc, m) => ({
        calories: acc.calories + (m.calories || 0),
        protein: acc.protein + (m.protein || 0),
        carbs: acc.carbs + (m.carbs || 0),
        fats: acc.fats + (m.fats || 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fats: 0 }
    );

    const result = computeSmartFoodRecommendations(req.user, consumed, allFoods);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const searchUsdaCatalog = async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    if (q.length < 2) {
      return res.json({ foods: [], usdaLive: true });
    }

    try {
      const foods = await searchUsdaFoods(q, 10);
      return res.json({ foods, usdaLive: true });
    } catch (apiError) {
      // Graceful fallback to local USDA-verified MongoDB records if network is offline
      const localFallback = await FoodItem.find({
        $or: [
          { name: { $regex: q, $options: 'i' } },
          { varietyGroup: { $regex: q, $options: 'i' } },
          { tags: { $regex: q, $options: 'i' } },
        ],
      })
        .limit(10)
        .lean();

      return res.json({
        foods: localFallback,
        usdaLive: false,
        note: 'USDA live API unreachable from current network; showing verified local USDA/IFCT catalog.',
      });
    }
  } catch (error) {
    next(error);
  }
};

export const importUsdaFood = async (req, res, next) => {
  try {
    const { fdcId, foodData } = req.body;
    if (!fdcId && !foodData) {
      return res.status(400).json({ message: 'fdcId or foodData is required' });
    }

    if (fdcId) {
      const existing = await FoodItem.findOne({ usdaFdcId: Number(fdcId) });
      if (existing) {
        return res.json({ food: existing, alreadyExists: true });
      }
    }

    let payload = foodData;
    if (!payload && fdcId) {
      payload = await getUsdaFoodById(fdcId);
    }

    const food = await FoodItem.create(payload);
    res.status(201).json({ food, alreadyExists: false });
  } catch (error) {
    next(error);
  }
};
