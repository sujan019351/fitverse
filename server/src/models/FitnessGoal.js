import mongoose from 'mongoose';

const fitnessGoalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Goal title is required'],
      trim: true,
    },
    category: {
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
      required: true,
    },
    metric: {
      type: String,
      default: 'Progress',
    },
    currentValue: {
      type: Number,
      default: 0,
    },
    targetValue: {
      type: Number,
      required: true,
    },
    unit: {
      type: String,
      default: 'kg',
    },
    deadline: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'paused'],
      default: 'active',
    },
  },
  { timestamps: true }
);

const FitnessGoal = mongoose.model('FitnessGoal', fitnessGoalSchema);
export default FitnessGoal;
