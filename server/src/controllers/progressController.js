import ProgressLog from '../models/ProgressLog.js';
import MealLog from '../models/MealLog.js';
import WorkoutLog from '../models/WorkoutLog.js';
import FitnessGoal from '../models/FitnessGoal.js';
import User from '../models/User.js';
import { calculateBMI, calculateFitnessMetrics, getBMICategory } from '../utils/fitnessCalculator.js';

export const getProgressLogs = async (req, res, next) => {
  try {
    const logs = await ProgressLog.find({ user: req.user._id }).sort({ date: 1 });
    const latest = logs.length ? logs[logs.length - 1] : null;
    const first = logs.length ? logs[0] : null;

    res.json({
      logs,
      summary: {
        currentWeight: latest?.weight ?? req.user.currentWeight,
        targetWeight: req.user.targetWeight,
        currentBmi: latest?.bmi ?? req.user.bmi,
        bmiCategory: getBMICategory(latest?.bmi ?? req.user.bmi),
        totalWeightChange:
          latest && first ? Number((latest.weight - first.weight).toFixed(1)) : 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getProgressAnalytics = async (req, res, next) => {
  try {
    const days = Math.min(90, Math.max(7, Number(req.query.days) || 30));
    const user = req.user;

    const startDateObj = new Date();
    startDateObj.setDate(startDateObj.getDate() - (days - 1));
    const startDateStr = startDateObj.toISOString().split('T')[0];

    const [progressLogs, mealLogs, workoutLogs, fitnessGoals] = await Promise.all([
      ProgressLog.find({ user: user._id }).sort({ date: 1 }).lean(),
      MealLog.find({ user: user._id, date: { $gte: startDateStr } }).lean(),
      WorkoutLog.find({
        user: user._id,
        status: 'completed',
        completedAt: { $gte: startDateObj },
      })
        .sort({ completedAt: 1 })
        .lean(),
      FitnessGoal.find({ user: user._id }).sort({ createdAt: -1 }).lean(),
    ]);

    // Build continuous daily date buckets
    const dailyMap = {};
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      dailyMap[key] = {
        date: key,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        calories: 0,
        calorieTarget: user.dailyCalorieTarget || 2200,
        protein: 0,
        proteinTarget: user.proteinTarget || 140,
        carbs: 0,
        fats: 0,
        fiber: 0,
        workouts: 0,
        durationMinutes: 0,
        caloriesBurned: 0,
      };
    }

    for (const meal of mealLogs) {
      if (dailyMap[meal.date]) {
        dailyMap[meal.date].calories += meal.calories || 0;
        dailyMap[meal.date].protein += meal.protein || 0;
        dailyMap[meal.date].carbs += meal.carbs || 0;
        dailyMap[meal.date].fats += meal.fats || 0;
        dailyMap[meal.date].fiber += meal.fiber || 0;
      }
    }

    for (const w of workoutLogs) {
      const key = new Date(w.completedAt || w.createdAt).toISOString().split('T')[0];
      if (dailyMap[key]) {
        dailyMap[key].workouts += 1;
        dailyMap[key].durationMinutes += w.durationMinutes || 0;
        dailyMap[key].caloriesBurned += w.caloriesBurned || 0;
      }
    }

    const dailySeries = Object.values(dailyMap).map((d) => ({
      ...d,
      calories: Math.round(d.calories),
      protein: Number(d.protein.toFixed(1)),
      carbs: Number(d.carbs.toFixed(1)),
      fats: Number(d.fats.toFixed(1)),
      fiber: Number(d.fiber.toFixed(1)),
    }));

    const nutritionDaysLogged = dailySeries.filter((d) => d.calories > 0);
    const avgDailyCalories = nutritionDaysLogged.length
      ? Math.round(
          nutritionDaysLogged.reduce((s, d) => s + d.calories, 0) / nutritionDaysLogged.length
        )
      : 0;
    const avgDailyProtein = nutritionDaysLogged.length
      ? Number(
          (
            nutritionDaysLogged.reduce((s, d) => s + d.protein, 0) / nutritionDaysLogged.length
          ).toFixed(1)
        )
      : 0;

    // Weekly workout consistency across expected target days
    const expectedWorkouts = Math.max(1, Math.round((days / 7) * (user.workoutDaysPerWeek || 4)));
    const totalWorkouts = workoutLogs.length;
    const workoutConsistencyPct = Math.min(100, Math.round((totalWorkouts / expectedWorkouts) * 100));

    // Calorie & protein adherence
    const calorieAdherencePct = nutritionDaysLogged.length
      ? Math.round(
          (nutritionDaysLogged.filter(
            (d) =>
              d.calories >= (user.dailyCalorieTarget || 2200) * 0.8 &&
              d.calories <= (user.dailyCalorieTarget || 2200) * 1.15
          ).length /
            nutritionDaysLogged.length) *
            100
        )
      : 0;

    const proteinAdherencePct = nutritionDaysLogged.length
      ? Math.round(
          (nutritionDaysLogged.filter((d) => d.protein >= (user.proteinTarget || 140) * 0.8)
            .length /
            nutritionDaysLogged.length) *
            100
        )
      : 0;

    // Weight progress towards target
    const startWeight = progressLogs.length ? progressLogs[0].weight : user.currentWeight;
    const latestWeight = progressLogs.length
      ? progressLogs[progressLogs.length - 1].weight
      : user.currentWeight;
    const targetWeight = user.targetWeight || latestWeight;
    const totalDeltaNeeded = Math.abs(targetWeight - startWeight);
    const achievedDelta = Math.abs(latestWeight - startWeight);
    const movingRightWay =
      (targetWeight <= startWeight && latestWeight <= startWeight) ||
      (targetWeight >= startWeight && latestWeight >= startWeight);
    const weightGoalProgressPct =
      totalDeltaNeeded < 0.2
        ? 100
        : movingRightWay
        ? Math.min(100, Math.round((achievedDelta / totalDeltaNeeded) * 100))
        : 0;

    const goalCards = fitnessGoals.map((g) => {
      const pct = Math.min(
        100,
        Math.max(0, Math.round(((g.currentValue || 0) / Math.max(g.targetValue || 1, 1)) * 100))
      );
      return {
        _id: g._id,
        title: g.title,
        category: g.category,
        metric: g.metric,
        currentValue: g.currentValue,
        targetValue: g.targetValue,
        unit: g.unit,
        status: g.status,
        progressPct: pct,
      };
    });

    res.json({
      days,
      weightSeries: progressLogs
        .filter((l) => l.date >= startDateStr || progressLogs.length <= 15)
        .map((l) => ({
          date: l.date,
          label: new Date(l.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          weight: l.weight,
          bmi: l.bmi,
          bodyFatPercent: l.bodyFatPercent ?? null,
          targetWeight,
        })),
      dailySeries,
      summary: {
        avgDailyCalories,
        avgDailyProtein,
        totalWorkouts,
        expectedWorkouts,
        totalWorkoutMinutes: workoutLogs.reduce((s, w) => s + (w.durationMinutes || 0), 0),
        totalCaloriesBurned: workoutLogs.reduce((s, w) => s + (w.caloriesBurned || 0), 0),
        workoutConsistencyPct,
        calorieAdherencePct,
        proteinAdherencePct,
        weightGoalProgressPct,
        startWeight,
        latestWeight,
        targetWeight,
      },
      goalProgress: goalCards,
    });
  } catch (error) {
    next(error);
  }
};

export const addProgressLog = async (req, res, next) => {
  try {
    const {
      date,
      weight,
      bodyFatPercent,
      measurements,
      heartRate,
      steps,
      photoUrl,
      notes,
    } = req.body;

    const targetDate = date || new Date().toISOString().split('T')[0];
    const numericWeight = Number(weight);
    const bmi = calculateBMI(numericWeight, req.user.height);

    const log = await ProgressLog.create({
      user: req.user._id,
      date: targetDate,
      weight: numericWeight,
      bmi,
      bodyFatPercent: bodyFatPercent ? Number(bodyFatPercent) : undefined,
      measurements: measurements || {},
      heartRate: heartRate ? Number(heartRate) : undefined,
      steps: steps ? Number(steps) : undefined,
      photoUrl: photoUrl || '',
      notes: notes || '',
    });

    // Update user's currentWeight and recalculated metrics
    const metrics = calculateFitnessMetrics({
      age: req.user.age,
      gender: req.user.gender,
      height: req.user.height,
      currentWeight: numericWeight,
      activityLevel: req.user.activityLevel,
      fitnessGoal: req.user.fitnessGoal,
    });

    await User.findByIdAndUpdate(req.user._id, {
      currentWeight: numericWeight,
      bmi: metrics.bmi,
      bmr: metrics.bmr,
      dailyCalorieTarget: metrics.dailyCalorieTarget,
      proteinTarget: metrics.proteinTarget,
      carbsTarget: metrics.carbsTarget,
      fatTarget: metrics.fatTarget,
    });

    res.status(201).json({ log, metrics });
  } catch (error) {
    next(error);
  }
};

export const deleteProgressLog = async (req, res, next) => {
  try {
    const deleted = await ProgressLog.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ message: 'Progress log not found' });
    }
    res.json({ message: 'Progress log deleted' });
  } catch (error) {
    next(error);
  }
};
