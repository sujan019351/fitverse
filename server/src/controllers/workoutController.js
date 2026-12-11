import Exercise from '../models/Exercise.js';
import WorkoutPlan from '../models/WorkoutPlan.js';
import WorkoutLog from '../models/WorkoutLog.js';
import WeeklyWorkoutSchedule from '../models/WeeklyWorkoutSchedule.js';
import { generateWeeklyWorkoutSchedule } from '../services/workoutPlannerService.js';

export const getExercises = async (req, res, next) => {
  try {
    const { category, difficulty, equipment, search } = req.query;
    const filter = {};
    if (category && category !== 'All') filter.category = category;
    if (difficulty && difficulty !== 'all') filter.difficulty = difficulty;
    if (equipment && equipment !== 'all') filter.equipmentCategory = equipment;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { muscleGroup: { $regex: search, $options: 'i' } },
        { secondaryMuscles: { $regex: search, $options: 'i' } },
        { equipment: { $regex: search, $options: 'i' } },
      ];
    }

    const exercises = await Exercise.find(filter).sort({ category: 1, name: 1 });
    res.json({ exercises });
  } catch (error) {
    next(error);
  }
};

export const getWorkoutPlans = async (req, res, next) => {
  try {
    const { level, goal } = req.query;
    const filter = {};
    if (level && level !== 'all') filter.level = level;
    if (goal && goal !== 'all') filter.goal = goal;

    const plans = await WorkoutPlan.find(filter)
      .populate('exercises.exercise')
      .sort({ level: 1, createdAt: -1 });
    res.json({ plans });
  } catch (error) {
    next(error);
  }
};

export const getWeeklySchedule = async (req, res, next) => {
  try {
    let schedule = await WeeklyWorkoutSchedule.findOne({
      user: req.user._id,
      isActive: true,
    }).sort({ createdAt: -1 });

    if (!schedule) {
      const allExercises = await Exercise.find({}).lean();
      const generated = generateWeeklyWorkoutSchedule(req.user, allExercises);
      schedule = await WeeklyWorkoutSchedule.create({
        user: req.user._id,
        ...generated,
        isActive: true,
      });
    }

    res.json({ schedule });
  } catch (error) {
    next(error);
  }
};

export const generateSchedule = async (req, res, next) => {
  try {
    const { fitnessGoal, experience, daysPerWeek, equipment, targetMuscleGroups } = req.body || {};
    const allExercises = await Exercise.find({}).lean();

    const generated = generateWeeklyWorkoutSchedule(req.user, allExercises, {
      fitnessGoal,
      experience,
      daysPerWeek,
      equipment,
      targetMuscleGroups,
    });

    await WeeklyWorkoutSchedule.updateMany({ user: req.user._id }, { isActive: false });
    const schedule = await WeeklyWorkoutSchedule.create({
      user: req.user._id,
      ...generated,
      isActive: true,
    });

    res.status(201).json({ schedule });
  } catch (error) {
    next(error);
  }
};

export const toggleScheduledDayComplete = async (req, res, next) => {
  try {
    const { id, dayNumber } = req.params;
    const schedule = await WeeklyWorkoutSchedule.findOne({ _id: id, user: req.user._id });
    if (!schedule) {
      return res.status(404).json({ message: 'Weekly workout schedule not found' });
    }

    const day = schedule.days.find((d) => d.dayNumber === Number(dayNumber));
    if (!day) {
      return res.status(404).json({ message: 'Scheduled day not found' });
    }

    day.completed = !day.completed;
    day.completedAt = day.completed ? new Date() : undefined;
    day.exercises.forEach((ex) => {
      ex.completed = day.completed;
    });

    await schedule.save();

    let workoutLog = null;
    if (day.completed && !day.isRestDay) {
      workoutLog = await WorkoutLog.create({
        user: req.user._id,
        title: `${day.dayName}: ${day.focus}`,
        category: day.muscleGroups?.[0] || 'Mixed',
        status: 'completed',
        startedAt: new Date(Date.now() - (day.estimatedMinutes || 45) * 60000),
        completedAt: new Date(),
        durationMinutes: day.estimatedMinutes || 45,
        caloriesBurned: day.estimatedCalories || 320,
        steps: 4800,
        exercisesCompleted: day.exercises.map((ex) => ({
          exercise: ex.exercise,
          name: ex.name,
          setsCompleted: ex.sets,
          repsCompleted: ex.reps,
          weightKg: 0,
        })),
        notes: `Completed from weekly schedule (${schedule.title})`,
      });
    }

    res.json({ schedule, workoutLog });
  } catch (error) {
    next(error);
  }
};

export const toggleScheduledExerciseComplete = async (req, res, next) => {
  try {
    const { id, dayNumber, exerciseItemId } = req.params;
    const schedule = await WeeklyWorkoutSchedule.findOne({ _id: id, user: req.user._id });
    if (!schedule) {
      return res.status(404).json({ message: 'Weekly workout schedule not found' });
    }

    const day = schedule.days.find((d) => d.dayNumber === Number(dayNumber));
    if (!day) {
      return res.status(404).json({ message: 'Scheduled day not found' });
    }

    const item = day.exercises.id(exerciseItemId);
    if (!item) {
      return res.status(404).json({ message: 'Exercise item not found' });
    }

    item.completed = !item.completed;
    const allDone = day.exercises.length > 0 && day.exercises.every((e) => e.completed);
    day.completed = allDone;
    day.completedAt = allDone ? new Date() : undefined;

    await schedule.save();
    res.json({ schedule });
  } catch (error) {
    next(error);
  }
};

export const startWorkout = async (req, res, next) => {
  try {
    const { workoutPlanId, title, category, exercisesCompleted } = req.body;
    let plan = null;
    if (workoutPlanId) {
      plan = await WorkoutPlan.findById(workoutPlanId).populate('exercises.exercise');
    }

    const mappedExercises =
      exercisesCompleted ||
      (plan
        ? plan.exercises.map((item) => ({
            exercise: item.exercise?._id,
            name: item.exercise?.name || 'Exercise',
            setsCompleted: item.sets || 3,
            repsCompleted: item.reps || '10',
            weightKg: 0,
          }))
        : []);

    const log = await WorkoutLog.create({
      user: req.user._id,
      workoutPlan: plan?._id,
      title: title || plan?.title || 'Custom Workout',
      category: category || (plan ? plan.goal : 'Mixed'),
      status: 'in_progress',
      startedAt: new Date(),
      exercisesCompleted: mappedExercises,
    });

    res.status(201).json({ workoutLog: log });
  } catch (error) {
    next(error);
  }
};

export const completeWorkout = async (req, res, next) => {
  try {
    const { durationMinutes, caloriesBurned, steps, heartRate, exercisesCompleted, notes } =
      req.body;

    const log = await WorkoutLog.findOne({ _id: req.params.id, user: req.user._id });
    if (!log) {
      return res.status(404).json({ message: 'Workout session not found' });
    }

    const elapsedMins =
      durationMinutes ||
      Math.max(10, Math.round((Date.now() - new Date(log.startedAt).getTime()) / 60000));

    log.status = 'completed';
    log.completedAt = new Date();
    log.durationMinutes = Number(elapsedMins);
    log.caloriesBurned = Number(caloriesBurned ?? Math.round(elapsedMins * 7.5));
    if (steps !== undefined) log.steps = Number(steps);
    if (heartRate !== undefined && heartRate !== '') log.heartRate = Number(heartRate);
    if (exercisesCompleted) log.exercisesCompleted = exercisesCompleted;
    if (notes !== undefined) log.notes = notes;

    await log.save();
    res.json({ workoutLog: log });
  } catch (error) {
    next(error);
  }
};

export const logQuickWorkout = async (req, res, next) => {
  try {
    const {
      title,
      category,
      durationMinutes,
      caloriesBurned,
      steps,
      heartRate,
      exercisesCompleted,
      notes,
    } = req.body;

    const mins = Number(durationMinutes) || 35;
    const log = await WorkoutLog.create({
      user: req.user._id,
      title: title || `${category || 'Fitness'} Session`,
      category: category || 'Mixed',
      status: 'completed',
      startedAt: new Date(Date.now() - mins * 60000),
      completedAt: new Date(),
      durationMinutes: mins,
      caloriesBurned: Number(caloriesBurned ?? Math.round(mins * 7.5)),
      steps: Number(steps || 0),
      heartRate: heartRate ? Number(heartRate) : undefined,
      exercisesCompleted: exercisesCompleted || [],
      notes: notes || '',
    });

    res.status(201).json({ workoutLog: log });
  } catch (error) {
    next(error);
  }
};

export const getWorkoutHistory = async (req, res, next) => {
  try {
    const logs = await WorkoutLog.find({ user: req.user._id })
      .populate('workoutPlan', 'title level goal')
      .sort({ completedAt: -1, createdAt: -1 })
      .limit(80);

    res.json({ logs });
  } catch (error) {
    next(error);
  }
};

export const updateWorkoutLog = async (req, res, next) => {
  try {
    const log = await WorkoutLog.findOne({ _id: req.params.id, user: req.user._id });
    if (!log) {
      return res.status(404).json({ message: 'Workout log not found' });
    }

    const { title, category, durationMinutes, caloriesBurned, steps, heartRate, notes, completedAt } =
      req.body;

    if (title !== undefined && String(title).trim()) log.title = String(title).trim();
    if (category !== undefined) log.category = category;
    if (durationMinutes !== undefined) log.durationMinutes = Math.max(1, Number(durationMinutes));
    if (caloriesBurned !== undefined) log.caloriesBurned = Math.max(0, Number(caloriesBurned));
    if (steps !== undefined) log.steps = Math.max(0, Number(steps));
    if (heartRate !== undefined) {
      log.heartRate = heartRate === '' || heartRate === null ? undefined : Number(heartRate);
    }
    if (notes !== undefined) log.notes = notes;
    if (completedAt) log.completedAt = new Date(completedAt);

    await log.save();
    res.json({ workoutLog: log });
  } catch (error) {
    next(error);
  }
};

export const deleteWorkoutLog = async (req, res, next) => {
  try {
    const deleted = await WorkoutLog.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ message: 'Workout log not found' });
    }
    res.json({ message: 'Workout log removed' });
  } catch (error) {
    next(error);
  }
};
