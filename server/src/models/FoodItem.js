import mongoose from 'mongoose';

const foodItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Food name is required'],
      trim: true,
    },
    varietyGroup: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      enum: [
        'Fruit',
        'Vegetable',
        'Dairy',
        'Eggs',
        'Meat',
        'Seafood',
        'Grain',
        'Nuts & Seeds',
        'Dal & Legumes',
        'Indian Food',
        'Snack',
        'Beverage',
      ],
      default: 'Grain',
    },
    imageUrl: {
      type: String,
      default: '',
    },
    servingSize: {
      type: String,
      required: true,
      default: '100g',
    },
    servingGrams: {
      type: Number,
      default: 100,
    },
    alternateServings: [
      {
        label: { type: String, required: true },
        grams: { type: Number, required: true },
      },
    ],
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
    vitamins: {
      vitaminA: { type: Number, default: 0 }, // mcg RAE
      vitaminB1: { type: Number, default: 0 }, // mg (Thiamin)
      vitaminB2: { type: Number, default: 0 }, // mg (Riboflavin)
      vitaminB3: { type: Number, default: 0 }, // mg (Niacin)
      vitaminB6: { type: Number, default: 0 }, // mg
      vitaminB9: { type: Number, default: 0 }, // mcg (Folate)
      vitaminB12: { type: Number, default: 0 }, // mcg
      vitaminC: { type: Number, default: 0 }, // mg
      vitaminD: { type: Number, default: 0 }, // mcg
      vitaminE: { type: Number, default: 0 }, // mg
      vitaminK: { type: Number, default: 0 }, // mcg
    },
    minerals: {
      calcium: { type: Number, default: 0 }, // mg
      iron: { type: Number, default: 0 }, // mg
      magnesium: { type: Number, default: 0 }, // mg
      potassium: { type: Number, default: 0 }, // mg
      zinc: { type: Number, default: 0 }, // mg
      sodium: { type: Number, default: 0 }, // mg
    },
    isVegetarian: {
      type: Boolean,
      default: true,
    },
    isVegan: {
      type: Boolean,
      default: false,
    },
    isEggetarian: {
      type: Boolean,
      default: false,
    },
    isIndianFood: {
      type: Boolean,
      default: false,
    },
    mealSuitability: {
      type: [String],
      default: ['lunch', 'dinner'],
    },
    tags: {
      type: [String],
      default: [],
    },
    usdaFdcId: {
      type: Number,
      index: true,
      sparse: true,
    },
    dataSource: {
      type: String,
      default: 'USDA FoodData Central',
    },
  },
  { timestamps: true }
);

foodItemSchema.index({ name: 'text', varietyGroup: 'text', tags: 'text', category: 'text' });

const FoodItem = mongoose.model('FoodItem', foodItemSchema);
export default FoodItem;
