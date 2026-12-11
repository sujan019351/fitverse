import mongoose from 'mongoose';

const exerciseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Exercise name is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Abs', 'Cardio'],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
    },
    equipment: {
      type: String,
      default: 'Bodyweight',
    },
    equipmentCategory: {
      type: String,
      enum: ['Full Gym', 'Dumbbells & Bench', 'Bodyweight / Home', 'Resistance Bands'],
      default: 'Full Gym',
    },
    muscleGroup: {
      type: String,
      default: '',
    },
    secondaryMuscles: {
      type: String,
      default: '',
    },
    imageUrl: {
      type: String,
      default: '',
    },
    videoUrl: {
      type: String,
      default: '',
    },
    instructions: {
      type: [String],
      default: [],
    },
    defaultSets: {
      type: Number,
      default: 3,
    },
    defaultReps: {
      type: String,
      default: '10-12',
    },
    restSeconds: {
      type: Number,
      default: 60,
    },
    durationMinutes: {
      type: Number,
      default: 10,
    },
    caloriesBurnedPerSet: {
      type: Number,
      default: 18,
    },
  },
  { timestamps: true }
);

const Exercise = mongoose.model('Exercise', exerciseSchema);
export default Exercise;
