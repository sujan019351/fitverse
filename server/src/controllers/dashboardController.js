import WorkoutLog from '../models/WorkoutLog.js';
import WorkoutPlan from '../models/WorkoutPlan.js';
import Exercise from '../models/Exercise.js';
import MealLog from '../models/MealLog.js';
import FoodItem from '../models/FoodItem.js';
import ProgressLog from '../models/ProgressLog.js';
import WaterLog from '../models/WaterLog.js';
import FitnessGoal from '../models/FitnessGoal.js';
import { getBMICategory } from '../utils/fitnessCalculator.js';
import { computeSmartFoodRecommendations } from '../services/dietPlannerService.js';
import { buildSmartRecommendations } from '../services/recommendationService.js';

const getTodayStr = () => new Date().toISOString().split('T')[0];

export const getDashboardData = async (req, res, next) => {
  try {
    const user = req.user;
    const today = getTodayStr();

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const [
      monthlyLogs,
      todayMeals,
      fitnessGoals,
      workoutPlans,
      recommendedExercises,
      progressLogs,
      waterLog,
      allFoods,
    ] = await Promise.all([
      WorkoutLog.find({
        user: user._id,
        status: 'completed',
        completedAt: { $gte: thirtyDaysAgo },
      }).sort({ completedAt: 1 }),
      MealLog.find({ user: user._id, date: today }),
      FitnessGoal.find({ user: user._id }).sort({ createdAt: -1 }),
      WorkoutPlan.find({}).populate('exercises.exercise').lean(),
      Exercise.find({ difficulty: user.fitnessExperience || 'beginner' }).limit(4).lean(),
      ProgressLog.find({ user: user._id }).sort({ date: 1 }).limit(15).lean(),
      WaterLog.findOne({ user: user._id, date: today }).lean(),
      FoodItem.find({}).lean(),
    ]);

    // 1. Activity Overview (30-day workout minutes & calories grouped by date)
    const activityMap = {};
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      activityMap[key] = {
        date: key,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        minutes: 0,
        calories: 0,
        workouts: 0,
      };
    }
    monthlyLogs.forEach((log) => {
      const key = new Date(log.completedAt || log.createdAt).toISOString().split('T')[0];
      if (activityMap[key]) {
        activityMap[key].minutes += log.durationMinutes || 0;
        activityMap[key].calories += log.caloriesBurned || 0;
        activityMap[key].workouts += 1;
      }
    });
    const activityOverview = Object.values(activityMap);

    // 2. Fitness Overview (Daily calories, protein, carbs, fats)
    const consumed = todayMeals.reduce(
      (acc, meal) => {
        acc.calories += meal.calories || 0;
        acc.protein += meal.protein || 0;
        acc.carbs += meal.carbs || 0;
        acc.fats += meal.fats || 0;
        return acc;
      },
      { calories: 0, protein: 0, carbs: 0, fats: 0 }
    );

    const fitnessOverview = {
      calories: { consumed: Math.round(consumed.calories), target: user.dailyCalorieTarget },
      protein: { consumed: Math.round(consumed.protein), target: user.proteinTarget },
      carbs: { consumed: Math.round(consumed.carbs), target: user.carbsTarget },
      fats: { consumed: Math.round(consumed.fats), target: user.fatTarget },
    };

    // 3. Recommended Workouts (Match goal/experience first)
    const sortedPlans = [...workoutPlans].sort((a, b) => {
      const aScore =
        (a.goal === user.fitnessGoal ? 2 : 0) +
        (a.level === user.fitnessExperience ? 1 : 0);
      const bScore =
        (b.goal === user.fitnessGoal ? 2 : 0) +
        (b.level === user.fitnessExperience ? 1 : 0);
      return bScore - aScore;
    });

    // 4. Fitness Statistics (Weekly activity, steps, optional heart rate)
    const weeklyMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      weeklyMap[key] = {
        date: key,
        day: d.toLocaleDateString('en-US', { weekday: 'short' }),
        activeMinutes: 0,
        steps: 0,
        heartRate: null,
        caloriesBurned: 0,
      };
    }

    monthlyLogs.forEach((log) => {
      const d = new Date(log.completedAt || log.createdAt);
      if (d >= sevenDaysAgo) {
        const key = d.toISOString().split('T')[0];
        if (weeklyMap[key]) {
          weeklyMap[key].activeMinutes += log.durationMinutes || 0;
          weeklyMap[key].steps += log.steps || 0;
          weeklyMap[key].caloriesBurned += log.caloriesBurned || 0;
          if (log.heartRate) {
            weeklyMap[key].heartRate = log.heartRate;
          }
        }
      }
    });

    progressLogs.forEach((p) => {
      if (weeklyMap[p.date]) {
        if (p.steps && p.steps > weeklyMap[p.date].steps) {
          weeklyMap[p.date].steps = p.steps;
        }
        if (p.heartRate && !weeklyMap[p.date].heartRate) {
          weeklyMap[p.date].heartRate = p.heartRate;
        }
      }
    });

    const weeklySeries = Object.values(weeklyMap);
    const totalWeeklySteps = weeklySeries.reduce((s, d) => s + d.steps, 0);
    const totalWeeklyMinutes = weeklySeries.reduce((s, d) => s + d.activeMinutes, 0);
    const hrEntries = weeklySeries.filter((d) => d.heartRate !== null);
    const latestHeartRate = hrEntries.length ? hrEntries[hrEntries.length - 1].heartRate : null;

    // 5. Progress Tracker (Weight & BMI history)
    const latestProgress = progressLogs.length ? progressLogs[progressLogs.length - 1] : null;
    const firstProgress = progressLogs.length ? progressLogs[0] : null;
    const weightChange =
      latestProgress && firstProgress
        ? Number((latestProgress.weight - firstProgress.weight).toFixed(1))
        : 0;

    // 6. Recommended Food (Based on remaining calories, protein, goal, and dietary preference)
    const smartRecs = computeSmartFoodRecommendations(user, consumed, allFoods);
    const remainingCalories = smartRecs.remainingCalories;
    const remainingProtein = smartRecs.remainingProtein;
    const recommendedFood = smartRecs.recommendations.slice(0, 5);
    const smartRecommendations = await buildSmartRecommendations(user);

    res.json({
      userSummary: {
        name: user.name,
        fitnessGoal: user.fitnessGoal,
        fitnessExperience: user.fitnessExperience,
        currentWeight: user.currentWeight,
        targetWeight: user.targetWeight,
        bmi: user.bmi,
        bmiCategory: getBMICategory(user.bmi),
        bmr: user.bmr,
      },
      activityOverview: {
        totalWorkoutsMonth: monthlyLogs.length,
        totalMinutesMonth: monthlyLogs.reduce((s, l) => s + (l.durationMinutes || 0), 0),
        totalCaloriesMonth: monthlyLogs.reduce((s, l) => s + (l.caloriesBurned || 0), 0),
        series: activityOverview,
      },
      fitnessOverview,
      fitnessGoals,
      recommendedWorkouts: {
        plans: sortedPlans.slice(0, 3),
        exercises: recommendedExercises,
      },
      fitnessStatistics: {
        weeklySeries,
        totalWeeklySteps,
        totalWeeklyMinutes,
        stepsTarget: user.stepsTarget,
        latestHeartRate,
      },
      progressTracker: {
        currentWeight: latestProgress?.weight ?? user.currentWeight,
        targetWeight: user.targetWeight,
        currentBmi: latestProgress?.bmi ?? user.bmi,
        bmiCategory: getBMICategory(latestProgress?.bmi ?? user.bmi),
        weightChange,
        series: progressLogs.map((p) => ({
          date: p.date,
          label: new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          weight: p.weight,
          bmi: p.bmi,
        })),
      },
      recommendedFood: {
        remainingCalories: Math.round(remainingCalories),
        remainingProtein: Math.round(remainingProtein),
        items: recommendedFood,
      },
      smartRecommendations,
      waterIntake: waterLog || {
        date: today,
        amountMl: 0,
        targetMl: user.waterTargetMl || 3000,
        entries: [],
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getSmartRecommendations = async (req, res, next) => {
  try {
    const recommendations = await buildSmartRecommendations(req.user);
    res.json(recommendations);
  } catch (error) {
    next(error);
  }
};
