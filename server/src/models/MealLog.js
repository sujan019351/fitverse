import mongoose from 'mongoose';

const mealLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    foodItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FoodItem',
    },
    foodName: {
      type: String,
      required: true,
      trim: true,
    },
    imageUrl: {
      type: String,
      default: '',
    },
    mealType: {
      type: String,
      enum: ['breakfast', 'morning_snack', 'lunch', 'evening_snack', 'dinner', 'snacks'],
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0.1,
      default: 1,
    },
    servingSize: {
      type: String,
      default: '1 serving',
    },
    servingGrams: {
      type: Number,
      default: 100,
    },
    calories: {
      type: Number,
      required: true,
      min: 0,
    },
    protein: {
      type: Number,
      required: true,
      min: 0,
    },
    carbs: {
      type: Number,
      required: true,
      min: 0,
    },
    fats: {
      type: Number,
      required: true,
      min: 0,
    },
    fiber: {
      type: Number,
      default: 0,
    },
    sugar: {
      type: Number,
      default: 0,
    },
    saturatedFat: {
      type: Number,
      default: 0,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
      index: true,
    },
    loggedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const MealLog = mongoose.model('MealLog', mealLogSchema);
export default MealLog;
