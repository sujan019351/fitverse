import mongoose from 'mongoose';

const workoutLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    workoutPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'WorkoutPlan',
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      default: 'Mixed',
    },
    status: {
      type: String,
      enum: ['in_progress', 'completed'],
      default: 'in_progress',
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
    },
    durationMinutes: {
      type: Number,
      default: 0,
    },
    caloriesBurned: {
      type: Number,
      default: 0,
    },
    steps: {
      type: Number,
      default: 0,
    },
    heartRate: {
      type: Number,
      min: 35,
      max: 230,
    },
    exercisesCompleted: [
      {
        exercise: { type: mongoose.Schema.Types.ObjectId, ref: 'Exercise' },
        name: { type: String, required: true },
        setsCompleted: { type: Number, default: 3 },
        repsCompleted: { type: String, default: '10' },
        weightKg: { type: Number, default: 0 },
      },
    ],
    notes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

const WorkoutLog = mongoose.model('WorkoutLog', workoutLogSchema);
export default WorkoutLog;
