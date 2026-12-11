import mongoose from 'mongoose';

const scheduledExerciseSchema = new mongoose.Schema(
  {
    exercise: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exercise',
    },
    name: { type: String, required: true },
    category: { type: String, required: true },
    muscleGroup: { type: String, default: '' },
    secondaryMuscles: { type: String, default: '' },
    equipment: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    videoUrl: { type: String, default: '' },
    instructions: { type: [String], default: [] },
    sets: { type: Number, default: 3 },
    reps: { type: String, default: '10-12' },
    restSeconds: { type: Number, default: 60 },
    completed: { type: Boolean, default: false },
  },
  { _id: true }
);

const scheduleDaySchema = new mongoose.Schema(
  {
    dayNumber: { type: Number, required: true },
    dayName: { type: String, required: true },
    focus: { type: String, required: true },
    muscleGroups: { type: [String], default: [] },
    isRestDay: { type: Boolean, default: false },
    estimatedMinutes: { type: Number, default: 45 },
    estimatedCalories: { type: Number, default: 320 },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date },
    exercises: [scheduledExerciseSchema],
  },
  { _id: true }
);

const weeklyWorkoutScheduleSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    fitnessGoal: { type: String, default: 'General Fitness' },
    experience: { type: String, default: 'intermediate' },
    daysPerWeek: { type: Number, default: 4 },
    equipment: { type: String, default: 'Full Gym' },
    targetMuscleGroups: { type: [String], default: [] },
    days: [scheduleDaySchema],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const WeeklyWorkoutSchedule = mongoose.model(
  'WeeklyWorkoutSchedule',
  weeklyWorkoutScheduleSchema
);
export default WeeklyWorkoutSchedule;
