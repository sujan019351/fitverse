/**
 * Smart Fitness & Body Analysis Calculator
 * Implements BMI, Mifflin-St Jeor BMR, TDEE, and Goal-Adjusted Macro & Micronutrient Targets.
 */

const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const GOAL_CALORIE_ADJUSTMENT = {
  'Lean Body / Body Recomposition': -150,
  'Fat Loss': -450,
  'Weight Loss': -450,
  'Muscle Building': 300,
  'Weight Gain': 500,
  'General Fitness': 0,
  'Weight Maintenance': 0,
};

const PROTEIN_PER_KG = {
  'Lean Body / Body Recomposition': 2.1,
  'Muscle Building': 2.0,
  'Fat Loss': 1.9,
  'Weight Loss': 1.9,
  'Weight Gain': 1.8,
  'General Fitness': 1.6,
  'Weight Maintenance': 1.6,
};

const FAT_CALORIE_RATIO = {
  'Lean Body / Body Recomposition': 0.25,
  'Muscle Building': 0.25,
  'Fat Loss': 0.27,
  'Weight Loss': 0.27,
  'Weight Gain': 0.28,
  'General Fitness': 0.28,
  'Weight Maintenance': 0.28,
};

export function calculateBMI(weightKg, heightCm) {
  if (!weightKg || !heightCm || heightCm <= 0) return 0;
  const heightM = heightCm / 100;
  return Number((weightKg / (heightM * heightM)).toFixed(1));
}

export function getBMICategory(bmi) {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}

export function getHealthyWeightRange(heightCm) {
  if (!heightCm || heightCm <= 0) return { minKg: 55, maxKg: 75 };
  const heightM = heightCm / 100;
  return {
    minKg: Number((18.5 * heightM * heightM).toFixed(1)),
    maxKg: Number((24.9 * heightM * heightM).toFixed(1)),
  };
}

export function calculateBMR({ weightKg, heightCm, age, gender = 'male' }) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  if (gender === 'female') return Math.round(base - 161);
  if (gender === 'other') return Math.round(base - 78);
  return Math.round(base + 5);
}

export function calculateFitnessMetrics({
  age = 26,
  gender = 'male',
  height = 175,
  currentWeight = 74,
  targetWeight = 70,
  activityLevel = 'moderate',
  fitnessGoal = 'General Fitness',
  workoutDaysPerWeek = 4,
}) {
  const bmi = calculateBMI(currentWeight, height);
  const bmiCategory = getBMICategory(bmi);
  const healthyWeightRange = getHealthyWeightRange(height);
  const bmr = calculateBMR({ weightKg: currentWeight, heightCm: height, age, gender });

  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel] || 1.55;
  const tdee = Math.round(bmr * multiplier);

  const adjustment = GOAL_CALORIE_ADJUSTMENT[fitnessGoal] ?? 0;
  const minCalories = gender === 'female' ? 1200 : 1400;
  const dailyCalorieTarget = Math.max(minCalories, Math.round(tdee + adjustment));

  const proteinFactor = PROTEIN_PER_KG[fitnessGoal] ?? 1.6;
  const referenceWeight =
    (fitnessGoal === 'Fat Loss' || fitnessGoal === 'Weight Loss') && currentWeight > targetWeight
      ? currentWeight * 0.7 + targetWeight * 0.3
      : currentWeight;
  const proteinTarget = Math.round(referenceWeight * proteinFactor);

  const fatRatio = FAT_CALORIE_RATIO[fitnessGoal] ?? 0.27;
  const fatTarget = Math.round((dailyCalorieTarget * fatRatio) / 9);
  const remainingCalories = dailyCalorieTarget - proteinTarget * 4 - fatTarget * 9;
  const carbsTarget = Math.max(60, Math.round(remainingCalories / 4));
  const fiberTarget = Math.max(25, Math.round((dailyCalorieTarget / 1000) * 14));

  const waterTargetMl = Math.max(2200, Math.round(currentWeight * 38 + (workoutDaysPerWeek >= 5 ? 250 : 0)));
  const stepsTarget =
    fitnessGoal === 'Fat Loss' || fitnessGoal === 'Weight Loss'
      ? 10000
      : fitnessGoal === 'Lean Body / Body Recomposition'
      ? 9000
      : fitnessGoal === 'Muscle Building'
      ? 8000
      : 8500;

  // 7700 kcal ~ 1 kg body tissue change
  const actualDelta = dailyCalorieTarget - tdee;
  const weeklyWeightChangeKg = Number(((actualDelta * 7) / 7700).toFixed(2));
  const weightDiff = Number((targetWeight - currentWeight).toFixed(1));
  let estimatedWeeksToGoal = null;
  if (Math.abs(weightDiff) >= 0.5 && Math.abs(weeklyWeightChangeKg) >= 0.1) {
    const sameDirection =
      (weightDiff < 0 && weeklyWeightChangeKg < 0) ||
      (weightDiff > 0 && weeklyWeightChangeKg > 0);
    if (sameDirection) {
      estimatedWeeksToGoal = Math.ceil(Math.abs(weightDiff / weeklyWeightChangeKg));
    }
  }

  return {
    bmi,
    bmiCategory,
    healthyWeightRange,
    bmr,
    tdee,
    calorieAdjustment: actualDelta,
    dailyCalorieTarget,
    proteinTarget,
    carbsTarget,
    fatTarget,
    fiberTarget,
    waterTargetMl,
    stepsTarget,
    weeklyWeightChangeKg,
    estimatedWeeksToGoal,
    macroPercentages: {
      proteinPct: Math.round(((proteinTarget * 4) / dailyCalorieTarget) * 100),
      carbsPct: Math.round(((carbsTarget * 4) / dailyCalorieTarget) * 100),
      fatsPct: Math.round(((fatTarget * 9) / dailyCalorieTarget) * 100),
    },
  };
}
