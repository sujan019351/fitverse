/**
 * USDA FoodData Central API Integration
 * Fetches verified nutritional profiles (macros, fiber, sugar, saturated fat,
 * Vitamins A, B-complex, C, D, E, K, and Minerals) from https://api.nal.usda.gov/fdc/v1
 */

const USDA_BASE_URL = 'https://api.nal.usda.gov/fdc/v1';

const CATEGORY_IMAGES = {
  Fruit: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=800&q=80',
  Vegetable: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
  Dairy: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=800&q=80',
  Eggs: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=800&q=80',
  Meat: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=800&q=80',
  Seafood: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80',
  Grain: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
  'Nuts & Seeds': 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=800&q=80',
  'Dal & Legumes': 'https://images.unsplash.com/photo-1585996746368-7a7b39e5d1e5?auto=format&fit=crop&w=800&q=80',
  'Indian Food': 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
  Snack: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=800&q=80',
  Beverage: 'https://images.unsplash.com/photo-1577805947697-89e18249d767?auto=format&fit=crop&w=800&q=80',
};

function inferCategory(description = '', foodCategory = '') {
  const text = `${description} ${foodCategory}`.toLowerCase();
  if (text.includes('egg')) return 'Eggs';
  if (text.includes('salmon') || text.includes('fish') || text.includes('tuna') || text.includes('shrimp') || text.includes('prawn') || text.includes('cod') || text.includes('seafood') || text.includes('finfish')) return 'Seafood';
  if (text.includes('chicken') || text.includes('turkey') || text.includes('beef') || text.includes('lamb') || text.includes('mutton') || text.includes('pork') || text.includes('poultry') || text.includes('meat')) return 'Meat';
  if (text.includes('milk') || text.includes('yogurt') || text.includes('cheese') || text.includes('paneer') || text.includes('curd') || text.includes('whey') || text.includes('dairy')) return 'Dairy';
  if (text.includes('almond') || text.includes('walnut') || text.includes('cashew') || text.includes('peanut') || text.includes('chia') || text.includes('flax') || text.includes('seed') || text.includes('nut')) return 'Nuts & Seeds';
  if (text.includes('lentil') || text.includes('dal') || text.includes('chickpea') || text.includes('bean') || text.includes('legume') || text.includes('tofu') || text.includes('soy')) return 'Dal & Legumes';
  if (text.includes('apple') || text.includes('banana') || text.includes('berry') || text.includes('orange') || text.includes('mango') || text.includes('avocado') || text.includes('fruit') || text.includes('papaya') || text.includes('pomegranate')) return 'Fruit';
  if (text.includes('spinach') || text.includes('broccoli') || text.includes('carrot') || text.includes('tomato') || text.includes('potato') || text.includes('onion') || text.includes('vegetable') || text.includes('kale') || text.includes('pepper')) return 'Vegetable';
  if (text.includes('rice') || text.includes('oat') || text.includes('wheat') || text.includes('bread') || text.includes('quinoa') || text.includes('roti') || text.includes('cereal') || text.includes('grain')) return 'Grain';
  return 'Grain';
}

function getNutrientValue(foodNutrients = [], numbers = [], ids = []) {
  for (const n of foodNutrients) {
    const num = String(n.nutrientNumber ?? n.nutrient?.number ?? '');
    const id = Number(n.nutrientId ?? n.nutrient?.id ?? 0);
    if (numbers.includes(num) || ids.includes(id)) {
      const val = n.value ?? n.amount ?? 0;
      return Number(Number(val).toFixed(2));
    }
  }
  return 0;
}

export function mapUsdaFoodToFitVerse(usdaFood) {
  const nutrients = usdaFood.foodNutrients || [];
  const category = inferCategory(usdaFood.description, usdaFood.foodCategory);
  const name = (usdaFood.description || 'USDA Food').replace(/,\s*raw$/i, ' (Raw)');
  const lower = name.toLowerCase();

  const isMeatOrSeafood = category === 'Meat' || category === 'Seafood';
  const isEgg = category === 'Eggs';
  const isDairy = category === 'Dairy';

  return {
    name,
    varietyGroup: name.split(',')[0].trim(),
    category,
    imageUrl: CATEGORY_IMAGES[category] || CATEGORY_IMAGES.Grain,
    servingSize: '100g',
    servingGrams: 100,
    alternateServings: [{ label: '100g (USDA standard)', grams: 100 }],
    calories: Math.round(getNutrientValue(nutrients, ['208', '957', '958'], [1008, 2047, 2048])),
    protein: getNutrientValue(nutrients, ['203'], [1003]),
    carbs: getNutrientValue(nutrients, ['205'], [1005]),
    fats: getNutrientValue(nutrients, ['204'], [1004]),
    fiber: getNutrientValue(nutrients, ['291'], [1079]),
    sugar: getNutrientValue(nutrients, ['269'], [2000]),
    saturatedFat: getNutrientValue(nutrients, ['606'], [1258]),
    vitamins: {
      vitaminA: getNutrientValue(nutrients, ['320'], [1106]),
      vitaminB1: getNutrientValue(nutrients, ['404'], [1165]),
      vitaminB2: getNutrientValue(nutrients, ['405'], [1166]),
      vitaminB3: getNutrientValue(nutrients, ['406'], [1167]),
      vitaminB6: getNutrientValue(nutrients, ['415'], [1175]),
      vitaminB9: getNutrientValue(nutrients, ['417', '435'], [1177, 1190]),
      vitaminB12: getNutrientValue(nutrients, ['418'], [1178]),
      vitaminC: getNutrientValue(nutrients, ['401'], [1162]),
      vitaminD: getNutrientValue(nutrients, ['328'], [1114]),
      vitaminE: getNutrientValue(nutrients, ['323'], [1109]),
      vitaminK: getNutrientValue(nutrients, ['430'], [1185]),
    },
    minerals: {
      calcium: getNutrientValue(nutrients, ['301'], [1087]),
      iron: getNutrientValue(nutrients, ['303'], [1089]),
      magnesium: getNutrientValue(nutrients, ['304'], [1090]),
      potassium: getNutrientValue(nutrients, ['306'], [1092]),
      zinc: getNutrientValue(nutrients, ['309'], [1095]),
      sodium: getNutrientValue(nutrients, ['307'], [1093]),
    },
    isVegetarian: !isMeatOrSeafood && !isEgg,
    isVegan: !isMeatOrSeafood && !isEgg && !isDairy && !lower.includes('honey'),
    isEggetarian: !isMeatOrSeafood,
    isIndianFood: false,
    mealSuitability: ['lunch', 'dinner'],
    tags: [category.toLowerCase(), 'usda'],
    usdaFdcId: usdaFood.fdcId,
    dataSource: 'USDA FoodData Central',
  };
}

export async function searchUsdaFoods(query, pageSize = 12) {
  const apiKey = process.env.USDA_API_KEY || 'DEMO_KEY';
  const url = `${USDA_BASE_URL}/foods/search?api_key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query,
      dataType: ['Foundation', 'SR Legacy', 'Survey (FNDDS)'],
      pageSize,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`USDA FoodData Central API error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  return (data.foods || []).map(mapUsdaFoodToFitVerse);
}

export async function getUsdaFoodById(fdcId) {
  const apiKey = process.env.USDA_API_KEY || 'DEMO_KEY';
  const url = `${USDA_BASE_URL}/food/${encodeURIComponent(fdcId)}?api_key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`USDA FoodData Central lookup failed (${response.status})`);
  }

  const data = await response.json();
  return mapUsdaFoodToFitVerse(data);
}
