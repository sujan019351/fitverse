import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    avatar: {
      type: String,
      default: '',
    },
    age: {
      type: Number,
      min: 13,
      max: 110,
      default: 26,
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
      default: 'male',
    },
    height: {
      type: Number,
      min: 100,
      max: 250,
      default: 175,
    },
    currentWeight: {
      type: Number,
      min: 25,
      max: 300,
      default: 74,
    },
    targetWeight: {
      type: Number,
      min: 25,
      max: 300,
      default: 70,
    },
    activityLevel: {
      type: String,
      enum: ['sedentary', 'light', 'moderate', 'active', 'very_active'],
      default: 'moderate',
    },
    fitnessExperience: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'intermediate',
    },
    fitnessGoal: {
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
      default: 'Muscle Building',
    },
    dietaryPreference: {
      type: String,
      enum: ['Vegetarian', 'Non-Vegetarian', 'Eggetarian', 'Vegan', 'Balanced'],
      default: 'Balanced',
    },
    workoutDaysPerWeek: {
      type: Number,
      min: 1,
      max: 7,
      default: 4,
    },
    workoutSessionMinutes: {
      type: Number,
      min: 15,
      max: 180,
      default: 50,
    },
    availableEquipment: {
      type: String,
      enum: ['Full Gym', 'Dumbbells & Bench', 'Bodyweight / Home', 'Resistance Bands'],
      default: 'Full Gym',
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
    bmi: { type: Number, default: 24.2 },
    bmr: { type: Number, default: 1700 },
    tdee: { type: Number, default: 2400 },
    dailyCalorieTarget: { type: Number, default: 2400 },
    proteinTarget: { type: Number, default: 150 },
    carbsTarget: { type: Number, default: 270 },
    fatTarget: { type: Number, default: 75 },
    fiberTarget: { type: Number, default: 32 },
    waterTargetMl: { type: Number, default: 3000 },
    stepsTarget: { type: Number, default: 8500 },
    notifications: {
      workoutReminders: { type: Boolean, default: true },
      mealReminders: { type: Boolean, default: true },
      hydrationReminders: { type: Boolean, default: true },
    },
    units: {
      type: String,
      enum: ['metric', 'imperial'],
      default: 'metric',
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;
