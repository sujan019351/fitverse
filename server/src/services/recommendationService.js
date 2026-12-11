import MealLog from '../models/MealLog.js';
import WorkoutLog from '../models/WorkoutLog.js';
import WaterLog from '../models/WaterLog.js';
import ProgressLog from '../models/ProgressLog.js';
import Exercise from '../models/Exercise.js';
import WorkoutPlan from '../models/WorkoutPlan.js';
import FoodItem from '../models/FoodItem.js';
import { computeSmartFoodRecommendations } from './dietPlannerService.js';

/**
 * Generates personalized food, workout, and actionable improvement recommendations
 * from the user's biometrics, targets, and 14-day activity history.
 */
export async function buildSmartRecommendations(user) {
  const today = new Date().toISOString().split('T')[0];
  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
  const fourteenDaysAgoStr = fourteenDaysAgo.toISOString().split('T')[0];

  const [recentMeals, todayMeals, recentWorkouts, waterLog, progressLogs, allFoods, allExercises, allPlans] =
    await Promise.all([
      MealLog.find({ user: user._id, date: { $gte: fourteenDaysAgoStr } }).lean(),
      MealLog.find({ user: user._id, date: today }).lean(),
      WorkoutLog.find({
        user: user._id,
        status: 'completed',
        completedAt: { $gte: fourteenDaysAgo },
      })
        .sort({ completedAt: -1 })
        .lean(),
      WaterLog.findOne({ user: user._id, date: today }).lean(),
      ProgressLog.find({ user: user._id }).sort({ date: -1 }).limit(5).lean(),
      FoodItem.find({}).lean(),
      Exercise.find({}).lean(),
      WorkoutPlan.find({}).populate('exercises.exercise').lean(),
    ]);

  // 1. Today's Nutrition & Food Suggestions
  const consumedToday = todayMeals.reduce(
    (acc, m) => ({
      calories: acc.calories + (m.calories || 0),
      protein: acc.protein + (m.protein || 0),
      carbs: acc.carbs + (m.carbs || 0),
      fats: acc.fats + (m.fats || 0),
      fiber: acc.fiber + (m.fiber || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 }
  );
  const foodRecs = computeSmartFoodRecommendations(user, consumedToday, allFoods);

  // 2. Analyze recent 7-day muscle group coverage & recommend workouts
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  const last7Workouts = recentWorkouts.filter(
    (w) => new Date(w.completedAt || w.createdAt) >= sevenDaysAgo
  );

  const trainedMuscles = new Set(last7Workouts.map((w) => w.category));
  const coreMuscleGroups = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Cardio'];
  const underTrainedMuscles = coreMuscleGroups.filter((m) => !trainedMuscles.has(m));

  const equipPref = (user.availableEquipment || 'Full Gym').toLowerCase();
  const suitableExercises = allExercises
    .filter((ex) => {
      if (equipPref.includes('bodyweight')) {
        return (ex.equipmentCategory || ex.equipment || '').toLowerCase().includes('bodyweight');
      }
      if (equipPref.includes('dumbbell')) {
        const eq = (ex.equipmentCategory || ex.equipment || '').toLowerCase();
        return eq.includes('dumbbell') || eq.includes('bodyweight');
      }
      return true;
    })
    .sort((a, b) => {
      const aUnder = underTrainedMuscles.includes(a.category) ? 2 : 0;
      const bUnder = underTrainedMuscles.includes(b.category) ? 2 : 0;
      const aLevel = a.difficulty === user.fitnessExperience ? 1 : 0;
      const bLevel = b.difficulty === user.fitnessExperience ? 1 : 0;
      return bUnder + bLevel - (aUnder + aLevel);
    })
    .slice(0, 4);

  const recommendedPlans = [...allPlans]
    .sort((a, b) => {
      const aScore =
        (a.goal === user.fitnessGoal ? 2 : 0) +
        (a.level === user.fitnessExperience ? 1 : 0);
      const bScore =
        (b.goal === user.fitnessGoal ? 2 : 0) +
        (b.level === user.fitnessExperience ? 1 : 0);
      return bScore - aScore;
    })
    .slice(0, 2);

  // 3. Actionable Improvements based on Profile & History
  const improvements = [];

  // Protein consistency check (last 7 days)
  const dailyTotals = {};
  for (const m of recentMeals) {
    if (!dailyTotals[m.date]) dailyTotals[m.date] = { calories: 0, protein: 0, fiber: 0 };
    dailyTotals[m.date].calories += m.calories || 0;
    dailyTotals[m.date].protein += m.protein || 0;
    dailyTotals[m.date].fiber += m.fiber || 0;
  }
  const loggedDayValues = Object.values(dailyTotals);
  const avgProtein = loggedDayValues.length
    ? Math.round(loggedDayValues.reduce((s, d) => s + d.protein, 0) / loggedDayValues.length)
    : 0;
  const avgFiber = loggedDayValues.length
    ? Math.round(loggedDayValues.reduce((s, d) => s + d.fiber, 0) / loggedDayValues.length)
    : 0;
  const avgCalories = loggedDayValues.length
    ? Math.round(loggedDayValues.reduce((s, d) => s + d.calories, 0) / loggedDayValues.length)
    : 0;

  if (loggedDayValues.length === 0) {
    improvements.push({
      id: 'log-meals',
      type: 'nutrition',
      priority: 'high',
      title: 'Start Logging Daily Meals',
      description: `Log your breakfast, lunch, and dinner to track progress toward your ${user.dailyCalorieTarget} kcal & ${user.proteinTarget}g protein targets.`,
      actionLabel: 'Open Meal Tracker',
      actionTo: '/nutrition',
    });
  } else if (avgProtein < (user.proteinTarget || 120) * 0.85) {
    const gap = Math.round((user.proteinTarget || 120) - avgProtein);
    improvements.push({
      id: 'protein-gap',
      type: 'nutrition',
      priority: 'high',
      title: `Boost Daily Protein by ~${gap}g`,
      description: `Your recent daily average is ${avgProtein}g vs your ${user.proteinTarget}g ${user.fitnessGoal} target. Add paneer, egg whites, Greek curd, or dal+soy chunks.`,
      actionLabel: 'Explore High-Protein Foods',
      actionTo: '/foods',
    });
  } else {
    improvements.push({
      id: 'protein-strong',
      type: 'nutrition',
      priority: 'positive',
      title: 'Strong Protein Consistency',
      description: `You are averaging ${avgProtein}g protein/day — aligned with your ${user.proteinTarget}g target for ${user.fitnessGoal}.`,
      actionLabel: 'View Diet Plan',
      actionTo: '/diet-planner',
    });
  }

  // Workout frequency vs target days/week
  const targetDays = user.workoutDaysPerWeek || 4;
  if (last7Workouts.length < targetDays) {
    const missing = targetDays - last7Workouts.length;
    improvements.push({
      id: 'workout-frequency',
      type: 'workout',
      priority: 'high',
      title: `${missing} More Session${missing > 1 ? 's' : ''} Needed This Week`,
      description: `You completed ${last7Workouts.length} of ${targetDays} planned workouts in the last 7 days.${
        underTrainedMuscles.length
          ? ` Priority focus: ${underTrainedMuscles.slice(0, 2).join(' & ')}.`
          : ''
      }`,
      actionLabel: 'Open Workout Planner',
      actionTo: '/workouts',
    });
  } else {
    improvements.push({
      id: 'workout-streak',
      type: 'workout',
      priority: 'positive',
      title: 'Weekly Training Target Hit',
      description: `Great consistency — ${last7Workouts.length} completed sessions in the last 7 days (${user.availableEquipment} split).`,
      actionLabel: 'View History',
      actionTo: '/workouts',
    });
  }

  // Muscle balance recommendation
  if (underTrainedMuscles.length > 0 && underTrainedMuscles.length < coreMuscleGroups.length) {
    improvements.push({
      id: 'muscle-balance',
      type: 'workout',
      priority: 'medium',
      title: `Balance ${underTrainedMuscles.slice(0, 2).join(' & ')} Training`,
      description: `No completed ${underTrainedMuscles.slice(0, 2).join(' or ')} sessions logged in the past 7 days. Include targeted sets in your next session.`,
      actionLabel: 'Generate Targeted Split',
      actionTo: '/workouts',
    });
  }

  // Hydration check
  const waterMl = waterLog?.amountMl || 0;
  const waterTarget = user.waterTargetMl || 3000;
  if (waterMl < waterTarget * 0.7) {
    improvements.push({
      id: 'hydration',
      type: 'recovery',
      priority: 'medium',
      title: 'Increase Today’s Hydration',
      description: `You have logged ${(waterMl / 1000).toFixed(2)}L of ${(waterTarget / 1000).toFixed(1)}L today. Staying hydrated supports metabolic output and recovery.`,
      actionLabel: 'Log Water',
      actionTo: '/progress',
    });
  }

  // Fiber or Calorie balance insight
  if (loggedDayValues.length > 0 && avgFiber < 22) {
    improvements.push({
      id: 'fiber-boost',
      type: 'nutrition',
      priority: 'medium',
      title: 'Add Dietary Fiber for Digestion & Satiety',
      description: `Your recent fiber average is ${avgFiber}g/day (recommended 25–35g). Include oats, sprouts, chia seeds, guava, or leafy sabzi.`,
      actionLabel: 'Browse High-Fiber Foods',
      actionTo: '/foods',
    });
  } else if (loggedDayValues.length > 0 && Math.abs(avgCalories - user.dailyCalorieTarget) > 350) {
    const isUnder = avgCalories < user.dailyCalorieTarget;
    improvements.push({
      id: 'calorie-pacing',
      type: 'nutrition',
      priority: 'medium',
      title: isUnder ? 'Calorie Intake Below Target' : 'Calorie Intake Above Target',
      description: `Your recent average is ${avgCalories} kcal/day vs your ${user.dailyCalorieTarget} kcal target. Adjust serving sizes in Diet Planner for steady ${user.fitnessGoal} progress.`,
      actionLabel: 'Adjust Diet Plan',
      actionTo: '/diet-planner',
    });
  }

  // Weight check-in reminder if no recent check-in
  const latestWeightDate = progressLogs[0]?.date;
  const daysSinceWeighIn = latestWeightDate
    ? Math.floor((Date.now() - new Date(latestWeightDate).getTime()) / 86400000)
    : 99;
  if (daysSinceWeighIn >= 7) {
    improvements.push({
      id: 'weigh-in',
      type: 'tracking',
      priority: 'medium',
      title: 'Log a Fresh Body Check-In',
      description: 'Update your weight and measurements in Progress Analytics so FitVerse can recalibrate your BMR and calorie targets.',
      actionLabel: 'Log Check-In',
      actionTo: '/progress',
    });
  }

  return {
    foods: {
      remainingCalories: foodRecs.remainingCalories,
      remainingProtein: foodRecs.remainingProtein,
      items: foodRecs.recommendations.slice(0, 5),
    },
    workouts: {
      underTrainedMuscles,
      plans: recommendedPlans,
      exercises: suitableExercises,
    },
    improvements: improvements.slice(0, 5),
    activitySummary: {
      workoutsLast7Days: last7Workouts.length,
      targetDaysPerWeek: targetDays,
      avgDailyCalories: avgCalories,
      avgDailyProtein: avgProtein,
      avgDailyFiber: avgFiber,
    },
  };
}
