import mongoose from 'mongoose';

const dietItemSchema = new mongoose.Schema(
  {
    foodItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FoodItem',
    },
    foodName: { type: String, required: true },
    imageUrl: { type: String, default: '' },
    category: { type: String, default: '' },
    servingSize: { type: String, default: '100g' },
    servingGrams: { type: Number, default: 100 },
    quantity: { type: Number, default: 1, min: 0.25 },
    baseCalories: { type: Number, default: 0 },
    baseProtein: { type: Number, default: 0 },
    baseCarbs: { type: Number, default: 0 },
    baseFats: { type: Number, default: 0 },
    baseFiber: { type: Number, default: 0 },
    calories: { type: Number, required: true },
    protein: { type: Number, required: true },
    carbs: { type: Number, required: true },
    fats: { type: Number, required: true },
    fiber: { type: Number, default: 0 },
  },
  { _id: true }
);

const dietPlanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    fitnessGoal: {
      type: String,
      default: 'General Fitness',
    },
    dietaryPreference: {
      type: String,
      default: 'Balanced',
    },
    targets: {
      calories: { type: Number, default: 2200 },
      protein: { type: Number, default: 140 },
      carbs: { type: Number, default: 240 },
      fats: { type: Number, default: 70 },
      fiber: { type: Number, default: 30 },
    },
    meals: {
      breakfast: [dietItemSchema],
      morning_snack: [dietItemSchema],
      lunch: [dietItemSchema],
      evening_snack: [dietItemSchema],
      dinner: [dietItemSchema],
    },
    totals: {
      calories: { type: Number, default: 0 },
      protein: { type: Number, default: 0 },
      carbs: { type: Number, default: 0 },
      fats: { type: Number, default: 0 },
      fiber: { type: Number, default: 0 },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const DietPlan = mongoose.model('DietPlan', dietPlanSchema);
export default DietPlan;
