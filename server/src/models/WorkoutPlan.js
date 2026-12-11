import mongoose from 'mongoose';

const workoutPlanSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Workout plan title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      required: true,
    },
    goal: {
      type: String,
      enum: [
        'Lean Body / Body Recomposition',
        'Muscle Building',
        'Fat Loss',
        'Weight Loss',
        'Weight Gain',
        'General Fitness',
        'Weight Maintenance',
      ],
      default: 'General Fitness',
    },
    durationMinutes: {
      type: Number,
      default: 45,
    },
    estimatedCalories: {
      type: Number,
      default: 320,
    },
    daysPerWeek: {
      type: Number,
      default: 4,
    },
    imageUrl: {
      type: String,
      default: '',
    },
    exercises: [
      {
        exercise: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Exercise',
          required: true,
        },
        sets: { type: Number, default: 3 },
        reps: { type: String, default: '10-12' },
        restSeconds: { type: Number, default: 60 },
        notes: { type: String, default: '' },
      },
    ],
  },
  { timestamps: true }
);

const WorkoutPlan = mongoose.model('WorkoutPlan', workoutPlanSchema);
export default WorkoutPlan;
