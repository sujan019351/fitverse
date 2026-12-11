/**
 * Smart Diet Plan Generator & Recommendation Engine
 * Dynamically builds personalized 5-meal daily plans from MongoDB FoodItem records
 * matched to user biometrics, fitness goals, and dietary preferences.
 */

const MEAL_ALLOCATION = {
  breakfast: 0.24,
  morning_snack: 0.1,
  lunch: 0.32,
  evening_snack: 0.12,
  dinner: 0.22,
};

export function filterFoodsByDiet(foods, dietaryPreference = 'Balanced') {
  if (dietaryPreference === 'Vegan') {
    return foods.filter((f) => f.isVegan);
  }
  if (dietaryPreference === 'Vegetarian') {
    return foods.filter((f) => f.isVegetarian);
  }
  if (dietaryPreference === 'Eggetarian') {
    return foods.filter(
      (f) => f.isVegetarian || f.isEggetarian || f.category === 'Eggs' || f.name.toLowerCase().includes('egg')
    );
  }
  return foods;
}

function roundToQuarter(val) {
  return Math.max(0.5, Math.min(4, Math.round(val * 4) / 4));
}

function scaleFoodItem(food, quantity) {
  const qty = Number(quantity) || 1;
  return {
    foodItem: food._id,
    foodName: food.name,
    imageUrl: food.imageUrl || '',
    category: food.category || '',
    servingSize: food.servingSize || `${food.servingGrams || 100}g`,
    servingGrams: food.servingGrams || 100,
    quantity: qty,
    baseCalories: food.calories,
    baseProtein: food.protein,
    baseCarbs: food.carbs,
    baseFats: food.fats,
    baseFiber: food.fiber || 0,
    calories: Math.round(food.calories * qty),
    protein: Number((food.protein * qty).toFixed(1)),
    carbs: Number((food.carbs * qty).toFixed(1)),
    fats: Number((food.fats * qty).toFixed(1)),
    fiber: Number(((food.fiber || 0) * qty).toFixed(1)),
  };
}

export function calculatePlanTotals(meals) {
  const slots = ['breakfast', 'morning_snack', 'lunch', 'evening_snack', 'dinner'];
  const totals = { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 };
  for (const slot of slots) {
    for (const item of meals[slot] || []) {
      totals.calories += item.calories || 0;
      totals.protein += item.protein || 0;
      totals.carbs += item.carbs || 0;
      totals.fats += item.fats || 0;
      totals.fiber += item.fiber || 0;
    }
  }
  return {
    calories: Math.round(totals.calories),
    protein: Number(totals.protein.toFixed(1)),
    carbs: Number(totals.carbs.toFixed(1)),
    fats: Number(totals.fats.toFixed(1)),
    fiber: Number(totals.fiber.toFixed(1)),
  };
}

function pickRandomWeighted(pool, usedIds, preferHighProtein = false, variantSeed = 0) {
  const available = pool.filter((f) => !usedIds.has(String(f._id)));
  const candidates = available.length > 0 ? available : pool;
  if (candidates.length === 0) return null;

  const sorted = [...candidates].sort((a, b) => {
    const aDensity = a.protein / Math.max(a.calories, 1);
    const bDensity = b.protein / Math.max(b.calories, 1);
    if (preferHighProtein) return bDensity - aDensity;
    return (b.protein + (b.fiber || 0)) - (a.protein + (a.fiber || 0));
  });

  const topSlice = sorted.slice(0, Math.min(sorted.length, 6));
  const idx = (Math.floor(Math.random() * topSlice.length) + variantSeed) % topSlice.length;
  return topSlice[idx];
}

function buildSlotItems(slot, targetSlotCalories, eligibleFoods, usedIds, goal, variantSeed = 0) {
  const isHighProteinGoal =
    goal === 'Muscle Building' ||
    goal === 'Lean Body / Body Recomposition' ||
    goal === 'Fat Loss' ||
    goal === 'Weight Loss';

  const slotPool = eligibleFoods.filter(
    (f) => Array.isArray(f.mealSuitability) && f.mealSuitability.includes(slot)
  );
  const pool = slotPool.length >= 3 ? slotPool : eligibleFoods;

  const isSnack = slot === 'morning_snack' || slot === 'evening_snack';
  const proteinPool = pool.filter((f) => f.protein >= 6 || f.category === 'Eggs' || f.category === 'Meat' || f.category === 'Seafood' || f.category === 'Dairy' || f.category === 'Dal & Legumes');
  const carbPool = pool.filter((f) => f.carbs >= 12 || f.category === 'Grain' || f.category === 'Fruit' || f.category === 'Indian Food' || f.category === 'Vegetable');

  const items = [];

  if (isSnack) {
    const primary = pickRandomWeighted(
      isHighProteinGoal && proteinPool.length ? proteinPool : pool,
      usedIds,
      isHighProteinGoal,
      variantSeed
    );
    if (primary) {
      usedIds.add(String(primary._id));
      const qty = roundToQuarter(
        targetSlotCalories / Math.max(primary.calories, 40)
      );
      items.push(scaleFoodItem(primary, Math.min(qty, 2)));
    }
    const currentCals = items.reduce((s, i) => s + i.calories, 0);
    if (targetSlotCalories - currentCals > 70 && pool.length > 1) {
      const secondaryPool = pool.filter(
        (f) => f.category === 'Fruit' || f.category === 'Nuts & Seeds' || f.category === 'Snack' || f.category === 'Beverage'
      );
      const secondary = pickRandomWeighted(
        secondaryPool.length ? secondaryPool : pool,
        usedIds,
        false,
        variantSeed + 1
      );
      if (secondary && !items.some((i) => String(i.foodItem) === String(secondary._id))) {
        usedIds.add(String(secondary._id));
        const qty = roundToQuarter((targetSlotCalories - currentCals) / Math.max(secondary.calories, 40));
        items.push(scaleFoodItem(secondary, Math.min(qty, 1.5)));
      }
    }
    return items;
  }

  // Main meals (Breakfast, Lunch, Dinner): combine a protein anchor + carb/grain + fiber/veg
  const proteinAnchor = pickRandomWeighted(
    proteinPool.length ? proteinPool : pool,
    usedIds,
    true,
    variantSeed
  );
  if (proteinAnchor) {
    usedIds.add(String(proteinAnchor._id));
    const anchorBudget = targetSlotCalories * 0.45;
    const qty = roundToQuarter(anchorBudget / Math.max(proteinAnchor.calories, 50));
    items.push(scaleFoodItem(proteinAnchor, Math.min(qty, 2.5)));
  }

  const afterProtein = items.reduce((s, i) => s + i.calories, 0);
  const remainingBudget = Math.max(80, targetSlotCalories - afterProtein);

  const carbBase = pickRandomWeighted(
    carbPool.length ? carbPool : pool,
    usedIds,
    false,
    variantSeed + 2
  );
  if (carbBase && !items.some((i) => String(i.foodItem) === String(carbBase._id))) {
    usedIds.add(String(carbBase._id));
    const carbBudget = remainingBudget * 0.68;
    const qty = roundToQuarter(carbBudget / Math.max(carbBase.calories, 50));
    items.push(scaleFoodItem(carbBase, Math.min(qty, 2.5)));
  }

  const afterCarb = items.reduce((s, i) => s + i.calories, 0);
  const thirdBudget = targetSlotCalories - afterCarb;
  if (thirdBudget > 65) {
    const sidePool = eligibleFoods.filter(
      (f) => f.category === 'Vegetable' || f.category === 'Fruit' || f.category === 'Dairy' || f.category === 'Dal & Legumes'
    );
    const sideItem = pickRandomWeighted(
      sidePool.length ? sidePool : pool,
      usedIds,
      false,
      variantSeed + 3
    );
    if (sideItem && !items.some((i) => String(i.foodItem) === String(sideItem._id))) {
      usedIds.add(String(sideItem._id));
      const qty = roundToQuarter(thirdBudget / Math.max(sideItem.calories, 40));
      items.push(scaleFoodItem(sideItem, Math.min(qty, 2)));
    }
  }

  return items;
}

export function generatePersonalizedDietPlan(user, allFoods, options = {}) {
  const targets = {
    calories: user.dailyCalorieTarget || 2200,
    protein: user.proteinTarget || 140,
    carbs: user.carbsTarget || 240,
    fats: user.fatTarget || 70,
    fiber: user.fiberTarget || 30,
  };

  const goal = options.fitnessGoal || user.fitnessGoal || 'General Fitness';
  const dietaryPreference = options.dietaryPreference || user.dietaryPreference || 'Balanced';
  const eligibleFoods = filterFoodsByDiet(allFoods, dietaryPreference);
  const pool = eligibleFoods.length >= 6 ? eligibleFoods : allFoods;

  const usedIds = new Set();
  const seed = Number(options.variantSeed ?? Math.floor(Math.random() * 100));

  const meals = {
    breakfast: buildSlotItems('breakfast', targets.calories * MEAL_ALLOCATION.breakfast, pool, usedIds, goal, seed),
    morning_snack: buildSlotItems('morning_snack', targets.calories * MEAL_ALLOCATION.morning_snack, pool, usedIds, goal, seed + 1),
    lunch: buildSlotItems('lunch', targets.calories * MEAL_ALLOCATION.lunch, pool, usedIds, goal, seed + 2),
    evening_snack: buildSlotItems('evening_snack', targets.calories * MEAL_ALLOCATION.evening_snack, pool, usedIds, goal, seed + 3),
    dinner: buildSlotItems('dinner', targets.calories * MEAL_ALLOCATION.dinner, pool, usedIds, goal, seed + 4),
  };

  const totals = calculatePlanTotals(meals);

  return {
    title: options.title || `${goal} (${dietaryPreference}) Daily Plan`,
    fitnessGoal: goal,
    dietaryPreference,
    targets,
    meals,
    totals,
  };
}

export function regenerateSingleMealSlot(slot, user, allFoods, currentMealFoodIds = []) {
  const targets = {
    calories: user.dailyCalorieTarget || 2200,
  };
  const dietaryPreference = user.dietaryPreference || 'Balanced';
  const goal = user.fitnessGoal || 'General Fitness';
  const eligibleFoods = filterFoodsByDiet(allFoods, dietaryPreference);
  const pool = eligibleFoods.length >= 4 ? eligibleFoods : allFoods;

  const usedIds = new Set(currentMealFoodIds.map(String));
  const seed = Math.floor(Math.random() * 100);
  const allocation = MEAL_ALLOCATION[slot] || 0.2;

  return buildSlotItems(slot, targets.calories * allocation, pool, usedIds, goal, seed);
}

export function getReplacementOptionsForMeal(slot, currentFoodId, user, allFoods) {
  const eligible = filterFoodsByDiet(allFoods, user.dietaryPreference || 'Balanced');
  const pool = eligible.length ? eligible : allFoods;
  const currentFood = allFoods.find((f) => String(f._id) === String(currentFoodId));
  const targetCalories = currentFood?.calories || 200;

  return [...pool]
    .filter((f) => String(f._id) !== String(currentFoodId))
    .sort((a, b) => {
      const aSuit = Array.isArray(a.mealSuitability) && a.mealSuitability.includes(slot) ? -80 : 0;
      const bSuit = Array.isArray(b.mealSuitability) && b.mealSuitability.includes(slot) ? -80 : 0;
      const aDiff = Math.abs(a.calories - targetCalories) + aSuit;
      const bDiff = Math.abs(b.calories - targetCalories) + bSuit;
      return aDiff - bDiff;
    })
    .slice(0, 8);
}

export function computeSmartFoodRecommendations(user, consumed, allFoods) {
  const targetCals = user.dailyCalorieTarget || 2200;
  const targetProtein = user.proteinTarget || 140;
  const targetCarbs = user.carbsTarget || 240;
  const targetFats = user.fatTarget || 70;

  const remainingCalories = Math.max(0, Math.round(targetCals - (consumed.calories || 0)));
  const remainingProtein = Math.max(0, Math.round(targetProtein - (consumed.protein || 0)));
  const remainingCarbs = Math.max(0, Math.round(targetCarbs - (consumed.carbs || 0)));
  const remainingFats = Math.max(0, Math.round(targetFats - (consumed.fats || 0)));

  const eligible = filterFoodsByDiet(allFoods, user.dietaryPreference || 'Balanced');
  const pool = eligible.length ? eligible : allFoods;
  const goal = user.fitnessGoal || 'General Fitness';

  const needsProteinFocus = remainingProtein >= 15;
  const isFatLoss = goal === 'Fat Loss' || goal === 'Weight Loss' || goal === 'Lean Body / Body Recomposition';

  const scored = pool
    .filter((f) => f.calories > 0)
    .map((food) => {
      const proteinPer100Kcal = (food.protein / Math.max(food.calories, 1)) * 100;
      let score = 0;
      let reason = '';

      if (needsProteinFocus) {
        score += proteinPer100Kcal * 4;
        if (food.protein >= 10) score += 25;
        reason = `High protein density (${food.protein}g per ${food.servingSize})`;
      } else if (remainingCarbs > remainingFats * 2 && remainingCarbs > 25) {
        score += (food.carbs / Math.max(food.calories, 1)) * 100 + (food.fiber || 0) * 3;
        reason = `Clean energy source (${food.carbs}g carbs, ${food.fiber || 0}g fiber)`;
      } else {
        score += food.protein * 2 + (food.fiber || 0) * 3;
        reason = `Balanced macro fit for ${goal}`;
      }

      if (isFatLoss && food.calories <= 220) {
        score += 18;
      }

      // Penalty if 1 serving exceeds remaining calories significantly
      if (remainingCalories > 0 && food.calories > remainingCalories + 100) {
        score -= 40;
      }

      // Compute suggested serving quantity to address remaining protein or calorie gap
      let suggestedQuantity = 1;
      if (needsProteinFocus && food.protein > 0) {
        const proteinGoalChunk = Math.min(remainingProtein, 40);
        const rawQty = proteinGoalChunk / food.protein;
        const maxCalQty = remainingCalories > 50 ? remainingCalories / Math.max(food.calories, 1) : 2;
        suggestedQuantity = Math.max(0.5, Math.min(3, Math.round(Math.min(rawQty, maxCalQty) * 2) / 2));
      } else if (remainingCalories > 100) {
        const rawQty = Math.min(remainingCalories, 350) / Math.max(food.calories, 1);
        suggestedQuantity = Math.max(0.5, Math.min(2.5, Math.round(rawQty * 2) / 2));
      }

      return {
        ...food,
        matchScore: Math.round(score),
        reason,
        suggestedQuantity,
        suggestedCalories: Math.round(food.calories * suggestedQuantity),
        suggestedProtein: Number((food.protein * suggestedQuantity).toFixed(1)),
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 8);

  return {
    remainingCalories,
    remainingProtein,
    remainingCarbs,
    remainingFats,
    recommendations: scored,
  };
}
