import dotenv from 'dotenv';
import connectDB from './src/config/db.js';
import User from './src/models/User.js';
import Exercise from './src/models/Exercise.js';
import WorkoutPlan from './src/models/WorkoutPlan.js';
import WorkoutLog from './src/models/WorkoutLog.js';
import FoodItem from './src/models/FoodItem.js';
import MealLog from './src/models/MealLog.js';
import DietPlan from './src/models/DietPlan.js';
import WeeklyWorkoutSchedule from './src/models/WeeklyWorkoutSchedule.js';
import ProgressLog from './src/models/ProgressLog.js';
import WaterLog from './src/models/WaterLog.js';
import FitnessGoal from './src/models/FitnessGoal.js';
import { sampleExercises, sampleFoods } from './src/utils/seedData.js';
import { calculateFitnessMetrics } from './src/utils/fitnessCalculator.js';
import { generatePersonalizedDietPlan } from './src/services/dietPlannerService.js';
import { generateWeeklyWorkoutSchedule } from './src/services/workoutPlannerService.js';

dotenv.config();

const formatDate = (daysAgo = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

const seedDatabase = async () => {
  await connectDB();

  console.log('Clearing existing FitVerse collections...');
  await Promise.all([
    User.deleteMany({}),
    Exercise.deleteMany({}),
    WorkoutPlan.deleteMany({}),
    WorkoutLog.deleteMany({}),
    FoodItem.deleteMany({}),
    MealLog.deleteMany({}),
    DietPlan.deleteMany({}),
    WeeklyWorkoutSchedule.deleteMany({}),
    ProgressLog.deleteMany({}),
    WaterLog.deleteMany({}),
    FitnessGoal.deleteMany({}),
  ]);

  console.log('Seeding exercises & Indian food database...');
  const createdExercises = await Exercise.insertMany(sampleExercises);
  const createdFoods = await FoodItem.insertMany(sampleFoods);

  const byName = (name) => createdExercises.find((e) => e.name === name)?._id;

  const plansData = [
    {
      title: 'Full Body Foundation',
      description:
        'Ideal starter split focusing on compound movements, posture control, and steady stamina.',
      level: 'beginner',
      goal: 'General Fitness',
      durationMinutes: 40,
      estimatedCalories: 290,
      daysPerWeek: 3,
      imageUrl:
        'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80',
      exercises: [
        { exercise: byName('Push-Ups'), sets: 3, reps: '12-15', restSeconds: 60 },
        { exercise: byName('Lat Pulldown'), sets: 3, reps: '10-12', restSeconds: 60 },
        { exercise: byName('Overhead Dumbbell Shoulder Press'), sets: 3, reps: '10-12', restSeconds: 60 },
        { exercise: byName('Walking Lunges'), sets: 3, reps: '12 per leg', restSeconds: 75 },
        { exercise: byName('Jump Rope Conditioning'), sets: 3, reps: '2 min', restSeconds: 45 },
      ],
    },
    {
      title: 'Hypertrophy Upper & Lower Power',
      description:
        'Structured muscle-building protocol combining progressive barbell lifts with targeted isolation.',
      level: 'intermediate',
      goal: 'Muscle Building',
      durationMinutes: 55,
      estimatedCalories: 410,
      daysPerWeek: 4,
      imageUrl:
        'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=80',
      exercises: [
        { exercise: byName('Barbell Bench Press'), sets: 4, reps: '8-10', restSeconds: 90 },
        { exercise: byName('Bent-Over Barbell Row'), sets: 4, reps: '8-12', restSeconds: 90 },
        { exercise: byName('Dumbbell Lateral Raises'), sets: 3, reps: '12-15', restSeconds: 60 },
        { exercise: byName('Dumbbell Bicep Curls'), sets: 3, reps: '12', restSeconds: 60 },
        { exercise: byName('Tricep Rope Pushdowns'), sets: 3, reps: '12-15', restSeconds: 60 },
      ],
    },
    {
      title: 'Metabolic Fat-Burn & Strength Circuit',
      description:
        'High-output conditioning paired with heavy compound legs and pull work for lean definition.',
      level: 'advanced',
      goal: 'Weight Loss',
      durationMinutes: 60,
      estimatedCalories: 540,
      daysPerWeek: 5,
      imageUrl:
        'https://images.unsplash.com/photo-1538805060514-97d9cc17730c?auto=format&fit=crop&w=900&q=80',
      exercises: [
        { exercise: byName('Barbell Back Squat'), sets: 4, reps: '8-10', restSeconds: 90 },
        { exercise: byName('Romanian Deadlift'), sets: 4, reps: '10', restSeconds: 90 },
        { exercise: byName('Pull-Ups'), sets: 4, reps: '8-10', restSeconds: 75 },
        { exercise: byName('Incline Dumbbell Press'), sets: 3, reps: '10-12', restSeconds: 60 },
        { exercise: byName('HIIT Treadmill Sprints'), sets: 8, reps: '30s/60s', restSeconds: 60 },
      ],
    },
  ];

  const createdPlans = await WorkoutPlan.insertMany(plansData);

  const demoProfile = {
    age: 26,
    gender: 'male',
    height: 176,
    currentWeight: 74.2,
    targetWeight: 71.0,
    activityLevel: 'moderate',
    fitnessExperience: 'intermediate',
    fitnessGoal: 'Muscle Building',
    dietaryPreference: 'Balanced',
    workoutDaysPerWeek: 4,
    workoutSessionMinutes: 50,
    availableEquipment: 'Full Gym',
  };
  const demoMetrics = calculateFitnessMetrics(demoProfile);

  const demoUser = await User.create({
    name: 'Aarav Sharma',
    email: 'demo@fitverse.io',
    password: 'Password123!',
    role: 'user',
    onboardingCompleted: true,
    ...demoProfile,
    ...demoMetrics,
  });

  const adminProfile = {
    age: 30,
    gender: 'male',
    height: 180,
    currentWeight: 78,
    targetWeight: 76,
    activityLevel: 'active',
    fitnessExperience: 'advanced',
    fitnessGoal: 'General Fitness',
    dietaryPreference: 'Balanced',
  };
  const adminMetrics = calculateFitnessMetrics(adminProfile);

  await User.create({
    name: 'FitVerse Admin',
    email: 'admin@fitverse.io',
    password: 'AdminPassword123!',
    role: 'admin',
    onboardingCompleted: true,
    ...adminProfile,
    ...adminMetrics,
  });

  // Seed Fitness Goals for demo user
  await FitnessGoal.insertMany([
    {
      user: demoUser._id,
      title: 'Lean Muscle Gain Target',
      category: 'Muscle Building',
      metric: 'Weekly Strength Sessions',
      currentValue: 4,
      targetValue: 5,
      unit: 'workouts',
      status: 'active',
    },
    {
      user: demoUser._id,
      title: 'Reach Target Body Weight',
      category: 'Weight Loss',
      metric: 'Body Weight',
      currentValue: 74.2,
      targetValue: 71.0,
      unit: 'kg',
      status: 'active',
    },
    {
      user: demoUser._id,
      title: 'Daily Protein Consistency',
      category: 'General Fitness',
      metric: 'Daily Protein',
      currentValue: 132,
      targetValue: demoMetrics.proteinTarget,
      unit: 'g',
      status: 'active',
    },
  ]);

  // Seed 21 days of workout history for monthly/weekly charts
  const workoutLogs = [];
  const categories = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Cardio'];
  for (let i = 20; i >= 0; i--) {
    if (i % 3 === 1 && i !== 1) continue; // realistic rest days
    const date = new Date();
    date.setDate(date.getDate() - i);
    const cat = categories[i % categories.length];
    const plan = createdPlans[i % createdPlans.length];
    workoutLogs.push({
      user: demoUser._id,
      workoutPlan: plan._id,
      title: `${cat} Power Session`,
      category: cat,
      status: 'completed',
      startedAt: new Date(date.getTime() - 48 * 60000),
      completedAt: date,
      durationMinutes: 42 + (i % 4) * 7,
      caloriesBurned: 310 + (i % 5) * 45,
      steps: 6800 + (i % 6) * 750,
      heartRate: 132 + (i % 4) * 6,
      exercisesCompleted: [
        {
          exercise: createdExercises[i % createdExercises.length]._id,
          name: createdExercises[i % createdExercises.length].name,
          setsCompleted: 4,
          repsCompleted: '10',
          weightKg: 40 + (i % 4) * 5,
        },
      ],
      notes: 'Strong energy and clean form.',
    });
  }
  await WorkoutLog.insertMany(workoutLogs);

  // Seed Today's Meal Logs for demo user using Indian & USDA foods
  const today = formatDate(0);
  const findFood = (substr) =>
    createdFoods.find((f) => f.name.toLowerCase().includes(substr.toLowerCase()));

  const oats = findFood('Rolled Oats');
  const eggs = findFood('Whole Boiled Egg');
  const banana = findFood('Banana');
  const rice = findFood('Basmati Rice');
  const dal = findFood('Toor Dal');
  const chicken = findFood('Grilled Chicken');
  const curd = findFood('Curd');
  const roti = findFood('Roti');
  const paneer = findFood('Paneer Bhurji');

  await MealLog.insertMany([
    {
      user: demoUser._id,
      foodItem: oats._id,
      foodName: oats.name,
      imageUrl: oats.imageUrl,
      mealType: 'breakfast',
      quantity: 1,
      servingSize: oats.servingSize,
      servingGrams: oats.servingGrams,
      calories: oats.calories,
      protein: oats.protein,
      carbs: oats.carbs,
      fats: oats.fats,
      fiber: oats.fiber,
      date: today,
    },
    {
      user: demoUser._id,
      foodItem: eggs._id,
      foodName: eggs.name,
      imageUrl: eggs.imageUrl,
      mealType: 'breakfast',
      quantity: 3,
      servingSize: eggs.servingSize,
      servingGrams: eggs.servingGrams * 3,
      calories: eggs.calories * 3,
      protein: Number((eggs.protein * 3).toFixed(1)),
      carbs: Number((eggs.carbs * 3).toFixed(1)),
      fats: Number((eggs.fats * 3).toFixed(1)),
      fiber: 0,
      date: today,
    },
    {
      user: demoUser._id,
      foodItem: banana._id,
      foodName: banana.name,
      imageUrl: banana.imageUrl,
      mealType: 'morning_snack',
      quantity: 1,
      servingSize: banana.servingSize,
      servingGrams: banana.servingGrams,
      calories: banana.calories,
      protein: banana.protein,
      carbs: banana.carbs,
      fats: banana.fats,
      fiber: banana.fiber,
      date: today,
    },
    {
      user: demoUser._id,
      foodItem: rice._id,
      foodName: rice.name,
      imageUrl: rice.imageUrl,
      mealType: 'lunch',
      quantity: 1,
      servingSize: rice.servingSize,
      servingGrams: rice.servingGrams,
      calories: rice.calories,
      protein: rice.protein,
      carbs: rice.carbs,
      fats: rice.fats,
      fiber: rice.fiber,
      date: today,
    },
    {
      user: demoUser._id,
      foodItem: dal._id,
      foodName: dal.name,
      imageUrl: dal.imageUrl,
      mealType: 'lunch',
      quantity: 1,
      servingSize: dal.servingSize,
      servingGrams: dal.servingGrams,
      calories: dal.calories,
      protein: dal.protein,
      carbs: dal.carbs,
      fats: dal.fats,
      fiber: dal.fiber,
      date: today,
    },
    {
      user: demoUser._id,
      foodItem: chicken._id,
      foodName: chicken.name,
      imageUrl: chicken.imageUrl,
      mealType: 'lunch',
      quantity: 1,
      servingSize: chicken.servingSize,
      servingGrams: chicken.servingGrams,
      calories: chicken.calories,
      protein: chicken.protein,
      carbs: chicken.carbs,
      fats: chicken.fats,
      fiber: 0,
      date: today,
    },
    {
      user: demoUser._id,
      foodItem: curd._id,
      foodName: curd.name,
      imageUrl: curd.imageUrl,
      mealType: 'evening_snack',
      quantity: 1,
      servingSize: curd.servingSize,
      servingGrams: curd.servingGrams,
      calories: curd.calories,
      protein: curd.protein,
      carbs: curd.carbs,
      fats: curd.fats,
      fiber: 0,
      date: today,
    },
    {
      user: demoUser._id,
      foodItem: roti._id,
      foodName: roti.name,
      imageUrl: roti.imageUrl,
      mealType: 'dinner',
      quantity: 2,
      servingSize: roti.servingSize,
      servingGrams: roti.servingGrams * 2,
      calories: roti.calories * 2,
      protein: Number((roti.protein * 2).toFixed(1)),
      carbs: Number((roti.carbs * 2).toFixed(1)),
      fats: Number((roti.fats * 2).toFixed(1)),
      fiber: Number((roti.fiber * 2).toFixed(1)),
      date: today,
    },
    {
      user: demoUser._id,
      foodItem: paneer._id,
      foodName: paneer.name,
      imageUrl: paneer.imageUrl,
      mealType: 'dinner',
      quantity: 1,
      servingSize: paneer.servingSize,
      servingGrams: paneer.servingGrams,
      calories: paneer.calories,
      protein: paneer.protein,
      carbs: paneer.carbs,
      fats: paneer.fats,
      fiber: paneer.fiber,
      date: today,
    },
  ]);

  // Seed 10 prior days of meal logs so Progress Analytics & Meal History have rich multi-day data
  const historicalMeals = [];
  const mealPool = [
    { item: oats, slot: 'breakfast', qty: 1 },
    { item: eggs, slot: 'breakfast', qty: 3 },
    { item: banana, slot: 'morning_snack', qty: 1 },
    { item: rice, slot: 'lunch', qty: 1 },
    { item: dal, slot: 'lunch', qty: 1 },
    { item: chicken, slot: 'lunch', qty: 1 },
    { item: curd, slot: 'evening_snack', qty: 1 },
    { item: roti, slot: 'dinner', qty: 2 },
    { item: paneer, slot: 'dinner', qty: 1 },
  ];
  for (let d = 1; d <= 10; d++) {
    const dayStr = formatDate(d);
    const scaleBias = d % 3 === 0 ? 1.1 : d % 2 === 0 ? 0.92 : 1.0;
    for (const m of mealPool) {
      if (!m.item) continue;
      if (d % 4 === 0 && m.slot === 'evening_snack') continue;
      const qty = Number((m.qty * scaleBias).toFixed(1));
      historicalMeals.push({
        user: demoUser._id,
        foodItem: m.item._id,
        foodName: m.item.name,
        imageUrl: m.item.imageUrl,
        mealType: m.slot,
        quantity: qty,
        servingSize: m.item.servingSize,
        servingGrams: Math.round((m.item.servingGrams || 100) * qty),
        calories: Math.round(m.item.calories * qty),
        protein: Number((m.item.protein * qty).toFixed(1)),
        carbs: Number((m.item.carbs * qty).toFixed(1)),
        fats: Number((m.item.fats * qty).toFixed(1)),
        fiber: Number(((m.item.fiber || 0) * qty).toFixed(1)),
        date: dayStr,
      });
    }
  }
  await MealLog.insertMany(historicalMeals);

  // Seed Personalized Diet Plan & Weekly Workout Schedule for demo user
  const initialDietPlan = generatePersonalizedDietPlan(demoUser.toObject(), createdFoods);
  await DietPlan.create({
    user: demoUser._id,
    ...initialDietPlan,
    isActive: true,
  });

  const initialSchedule = generateWeeklyWorkoutSchedule(demoUser.toObject(), createdExercises);
  await WeeklyWorkoutSchedule.create({
    user: demoUser._id,
    ...initialSchedule,
    isActive: true,
  });

  // Seed Progress Logs over past 6 weeks
  const weights = [76.4, 76.0, 75.5, 75.1, 74.8, 74.5, 74.2];
  const progressLogs = weights.map((w, idx) => {
    const daysAgo = (weights.length - 1 - idx) * 6;
    const heightM = 1.76;
    const bmi = Number((w / (heightM * heightM)).toFixed(1));
    return {
      user: demoUser._id,
      date: formatDate(daysAgo),
      weight: w,
      bmi,
      bodyFatPercent: Number((18.5 - idx * 0.3).toFixed(1)),
      measurements: {
        chest: 101 + idx * 0.2,
        waist: 84 - idx * 0.4,
        hips: 96 - idx * 0.2,
        arms: 35.5 + idx * 0.15,
        thighs: 56 + idx * 0.1,
      },
      heartRate: 68 - (idx % 3),
      steps: 7900 + idx * 320,
      notes: idx === weights.length - 1 ? 'Feeling leaner and stronger.' : 'Consistent weekly check-in.',
    };
  });
  await ProgressLog.insertMany(progressLogs);

  // Seed Today's Water Log
  await WaterLog.create({
    user: demoUser._id,
    date: today,
    amountMl: 2000,
    targetMl: demoMetrics.waterTargetMl,
    entries: [
      { amountMl: 500, time: '07:30' },
      { amountMl: 500, time: '11:15' },
      { amountMl: 500, time: '15:00' },
      { amountMl: 500, time: '18:30' },
    ],
  });

  console.log('Seed complete!');
  console.log('Demo User: demo@fitverse.io / Password123!');
  console.log('Admin User: admin@fitverse.io / AdminPassword123!');
  process.exit(0);
};

seedDatabase().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
