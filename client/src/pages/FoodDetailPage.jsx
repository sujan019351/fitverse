import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import {
  ArrowLeft,
  Plus,
  CheckCircle2,
  Scale,
  Flame,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import api from '../api/axios';
import { Card, CardHeader } from '../components/common/Card';
import SmartImage from '../components/common/SmartImage';
import StatBadge from '../components/common/StatBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorAlert from '../components/common/ErrorAlert';

const MEAL_SLOTS = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'morning_snack', label: 'Morning Snacks' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'evening_snack', label: 'Evening Snacks' },
  { id: 'dinner', label: 'Dinner' },
];

// Reference Daily Values (adults, FDA/ICMR standard) for % DV micronutrient charts
const DAILY_VALUES = {
  vitaminA: { label: 'Vitamin A', dv: 900, unit: 'mcg' },
  vitaminB1: { label: 'Vitamin B1 (Thiamin)', dv: 1.2, unit: 'mg' },
  vitaminB2: { label: 'Vitamin B2 (Riboflavin)', dv: 1.3, unit: 'mg' },
  vitaminB3: { label: 'Vitamin B3 (Niacin)', dv: 16, unit: 'mg' },
  vitaminB6: { label: 'Vitamin B6', dv: 1.7, unit: 'mg' },
  vitaminB9: { label: 'Vitamin B9 (Folate)', dv: 400, unit: 'mcg' },
  vitaminB12: { label: 'Vitamin B12', dv: 2.4, unit: 'mcg' },
  vitaminC: { label: 'Vitamin C', dv: 90, unit: 'mg' },
  vitaminD: { label: 'Vitamin D', dv: 20, unit: 'mcg' },
  vitaminE: { label: 'Vitamin E', dv: 15, unit: 'mg' },
  vitaminK: { label: 'Vitamin K', dv: 120, unit: 'mcg' },
};

const MINERAL_VALUES = {
  calcium: { label: 'Calcium', dv: 1000, unit: 'mg' },
  iron: { label: 'Iron', dv: 18, unit: 'mg' },
  magnesium: { label: 'Magnesium', dv: 420, unit: 'mg' },
  potassium: { label: 'Potassium', dv: 4700, unit: 'mg' },
  zinc: { label: 'Zinc', dv: 11, unit: 'mg' },
  sodium: { label: 'Sodium', dv: 2300, unit: 'mg' },
};

export default function FoodDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [food, setFood] = useState(null);
  const [varieties, setVarieties] = useState([]);
  const [grams, setGrams] = useState(100);
  const [mealType, setMealType] = useState('lunch');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [addedMsg, setAddedMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadFood = async () => {
      setLoading(true);
      setError('');
      setAddedMsg('');
      try {
        const { data } = await api.get(`/foods/${id}`);
        if (!active) return;
        setFood(data.food);
        setVarieties(data.varieties || []);
        setGrams(data.food?.servingGrams || 100);
      } catch (err) {
        if (!active) return;
        setError(err.response?.data?.message || 'Unable to load food details.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadFood();
    return () => {
      active = false;
    };
  }, [id]);

  const scaled = useMemo(() => {
    if (!food) return null;
    const baseGrams = food.servingGrams || 100;
    const factor = Math.max(0, Number(grams) || 0) / baseGrams;
    const scaleNum = (val, dec = 1) => Number(((val || 0) * factor).toFixed(dec));

    const vitamins = {};
    for (const key of Object.keys(DAILY_VALUES)) {
      vitamins[key] = scaleNum(food.vitamins?.[key], 2);
    }

    const minerals = {};
    for (const key of Object.keys(MINERAL_VALUES)) {
      minerals[key] = scaleNum(food.minerals?.[key], 1);
    }

    return {
      calories: Math.round((food.calories || 0) * factor),
      protein: scaleNum(food.protein),
      carbs: scaleNum(food.carbs),
      fats: scaleNum(food.fats),
      fiber: scaleNum(food.fiber),
      sugar: scaleNum(food.sugar),
      saturatedFat: scaleNum(food.saturatedFat),
      vitamins,
      minerals,
    };
  }, [food, grams]);

  const handleAddToMeal = async () => {
    if (!food) return;
    setAdding(true);
    setError('');
    setAddedMsg('');
    try {
      await api.post('/meals', {
        foodItemId: food._id,
        mealType,
        customGrams: Number(grams) || 100,
        date,
      });
      const label = MEAL_SLOTS.find((m) => m.id === mealType)?.label || mealType;
      setAddedMsg(`Added ${grams}g of ${food.name} to ${label} (${date}).`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add food to daily meals.');
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading complete nutritional breakdown..." />;
  if (!food || !scaled) {
    return (
      <div className="space-y-4">
        <button type="button" onClick={() => navigate('/foods')} className="fv-btn-ghost">
          <ArrowLeft className="w-4 h-4" /> Back to Food Explorer
        </button>
        <ErrorAlert message={error || 'Food item not found.'} />
      </div>
    );
  }

  const macroCalData = [
    { name: 'Protein', value: Math.max(0.1, scaled.protein * 4), grams: scaled.protein, color: '#36E6B5' },
    { name: 'Carbs', value: Math.max(0.1, scaled.carbs * 4), grams: scaled.carbs, color: '#D6FF80' },
    { name: 'Fats', value: Math.max(0.1, scaled.fats * 9), grams: scaled.fats, color: '#FBBF24' },
  ];

  const mineralChartData = Object.entries(MINERAL_VALUES).map(([key, meta]) => ({
    name: meta.label,
    pctDv: Math.min(100, Math.round((scaled.minerals[key] / meta.dv) * 100)),
    amount: `${scaled.minerals[key]} ${meta.unit}`,
  }));

  const servingPresets = [
    ...(food.alternateServings || []),
    ...((food.alternateServings || []).some((s) => s.grams === 100)
      ? []
      : [{ label: '100g', grams: 100 }]),
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex items-center justify-between gap-4">
        <button type="button" onClick={() => navigate('/foods')} className="fv-btn-ghost text-xs">
          <ArrowLeft className="w-4 h-4" /> Back to Food Explorer
        </button>
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <ShieldCheck className="w-4 h-4 text-[#36E6B5]" />
          <span>Source: {food.dataSource || 'USDA FoodData Central'}</span>
        </div>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {addedMsg && (
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#36E6B5]/15 border border-[#36E6B5]/40 px-4 py-3 text-sm text-[#36E6B5]">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" /> {addedMsg}
          </span>
          <button
            type="button"
            onClick={() => navigate('/nutrition')}
            className="text-xs font-bold underline"
          >
            View Meal Log
          </button>
        </div>
      )}

      {/* Hero Card: Image + Quantity Calculator + Log Meal */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <Card className="xl:col-span-5 p-0 overflow-hidden">
          <div className="relative h-64 sm:h-72 bg-[#0B0C0E]">
            <SmartImage
              src={food.imageUrl}
              alt={food.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#121316] via-[#121316]/30 to-transparent" />
            <div className="absolute top-4 left-4 flex flex-wrap gap-2">
              <StatBadge label={food.category} variant="teal" />
              {food.isIndianFood && <StatBadge label="Indian Food" variant="lime" />}
              {food.isVegan && <StatBadge label="Vegan" variant="teal" />}
              {food.isVegetarian && !food.isVegan && <StatBadge label="Vegetarian" variant="muted" />}
            </div>
            <div className="absolute bottom-4 left-5 right-5">
              <h1 className="text-2xl font-extrabold text-white">{food.name}</h1>
              <p className="text-xs text-zinc-300 mt-1">
                Base serving: {food.servingSize} • Current calculation: <strong className="text-[#D6FF80]">{grams}g</strong>
              </p>
            </div>
          </div>

          <div className="p-5 space-y-4">
            {/* Serving Presets & Custom Grams */}
            <div>
              <label className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5 mb-2">
                <Scale className="w-3.5 h-3.5 text-[#D6FF80]" /> Adjust Serving Quantity
              </label>
              <div className="flex flex-wrap gap-2 mb-3">
                {servingPresets.map((preset, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setGrams(preset.grams)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                      Number(grams) === preset.grams
                        ? 'bg-[#D6FF80] text-[#050505] border-[#D6FF80]'
                        : 'bg-[#0B0C0E] border-white/[0.08] text-zinc-300 hover:border-white/20'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-zinc-500 mb-1">Quantity (grams)</label>
                  <input
                    type="number"
                    min="5"
                    max="2000"
                    step="5"
                    value={grams}
                    onChange={(e) => setGrams(Math.max(1, Number(e.target.value)))}
                    className="fv-input text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-500 mb-1">Servings Multiplier</label>
                  <div className="flex items-center gap-1.5">
                    {[0.5, 1, 1.5, 2].map((mult) => (
                      <button
                        key={mult}
                        type="button"
                        onClick={() => setGrams(Math.round((food.servingGrams || 100) * mult))}
                        className="flex-1 py-2.5 rounded-xl bg-[#0B0C0E] border border-white/[0.08] text-xs font-semibold text-zinc-300 hover:border-[#36E6B5]"
                      >
                        {mult}×
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Add to Daily Meal */}
            <div className="pt-4 border-t border-white/[0.06] space-y-3">
              <p className="text-xs font-semibold text-white">Add to Daily Meals</p>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value)}
                  className="fv-input text-xs py-2"
                >
                  {MEAL_SLOTS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="fv-input text-xs py-2"
                />
              </div>
              <button
                type="button"
                onClick={handleAddToMeal}
                disabled={adding}
                className="fv-btn-primary w-full py-3"
              >
                <Plus className="w-4 h-4" />
                {adding ? 'Logging Meal...' : `Add ${grams}g (${scaled.calories} kcal) to Meal`}
              </button>
            </div>
          </div>
        </Card>

        {/* Macronutrients + Charts */}
        <div className="xl:col-span-7 space-y-6">
          <Card>
            <CardHeader
              title="Macronutrient & Fiber Breakdown"
              subtitle={`Recalculated for ${grams}g serving`}
              badge={<Flame className="w-4 h-4 text-[#D6FF80]" />}
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-[#D6FF80]/15 to-transparent border border-[#D6FF80]/30">
                <p className="text-[11px] text-zinc-400">Calories</p>
                <p className="text-2xl font-extrabold text-[#D6FF80] mt-1">
                  {scaled.calories} <span className="text-xs font-normal text-white">kcal</span>
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.06]">
                <p className="text-[11px] text-zinc-400">Protein</p>
                <p className="text-2xl font-extrabold text-[#36E6B5] mt-1">{scaled.protein}g</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.06]">
                <p className="text-[11px] text-zinc-400">Carbohydrates</p>
                <p className="text-2xl font-extrabold text-white mt-1">{scaled.carbs}g</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.06]">
                <p className="text-[11px] text-zinc-400">Total Fats</p>
                <p className="text-2xl font-extrabold text-amber-300 mt-1">{scaled.fats}g</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-6">
              <div className="p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] flex items-center justify-between">
                <span className="text-xs text-zinc-400">Dietary Fibre</span>
                <span className="text-sm font-bold text-[#36E6B5]">{scaled.fiber}g</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] flex items-center justify-between">
                <span className="text-xs text-zinc-400">Sugar</span>
                <span className="text-sm font-bold text-white">{scaled.sugar}g</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] flex items-center justify-between">
                <span className="text-xs text-zinc-400">Saturated Fat</span>
                <span className="text-sm font-bold text-amber-300">{scaled.saturatedFat}g</span>
              </div>
            </div>

            {/* Interactive Macro + Mineral Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-white/[0.06]">
              <div>
                <p className="text-xs font-semibold text-zinc-300 mb-2">Calorie Source Split</p>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={macroCalData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={45}
                        outerRadius={72}
                        paddingAngle={4}
                      >
                        {macroCalData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#141519',
                          border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: '12px',
                          fontSize: '12px',
                        }}
                        formatter={(val, name, props) => [
                          `${props.payload.grams}g (${Math.round(val)} kcal)`,
                          name,
                        ]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-4 text-[11px] text-zinc-400">
                  {macroCalData.map((m) => (
                    <span key={m.name} className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: m.color }} />
                      {m.name}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-zinc-300 mb-2">Minerals (% Daily Value)</p>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={mineralChartData} layout="vertical" margin={{ left: 10, right: 16 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis type="number" domain={[0, 100]} tick={{ fill: '#71717a', fontSize: 10 }} unit="%" />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={72}
                        tick={{ fill: '#d4d4d8', fontSize: 11 }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#141519',
                          border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: '12px',
                          fontSize: '12px',
                        }}
                        formatter={(val, _n, props) => [`${props.payload.amount} (${val}% DV)`, 'Amount']}
                      />
                      <Bar dataKey="pctDv" fill="#36E6B5" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Vitamins & Minerals Full Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader
            title="Vitamins Profile (A, B-Complex, C, D, E, K)"
            subtitle={`Amounts per ${grams}g serving vs Daily Value`}
            badge={<Sparkles className="w-4 h-4 text-[#D6FF80]" />}
          />
          <div className="space-y-2.5">
            {Object.entries(DAILY_VALUES).map(([key, meta]) => {
              const val = scaled.vitamins[key] ?? 0;
              const pct = Math.min(100, Math.round((val / meta.dv) * 100));
              return (
                <div key={key} className="p-3 rounded-2xl bg-[#0B0C0E] border border-white/[0.05]">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-zinc-200">{meta.label}</span>
                    <span className="font-bold text-white">
                      {val} {meta.unit}{' '}
                      <span className="text-[11px] font-semibold text-[#D6FF80]">({pct}% DV)</span>
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#D6FF80] to-[#36E6B5]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Essential Minerals Profile"
            subtitle="Calcium, Iron, Magnesium, Potassium, Zinc & Sodium"
            badge={<Sparkles className="w-4 h-4 text-[#36E6B5]" />}
          />
          <div className="space-y-3">
            {Object.entries(MINERAL_VALUES).map(([key, meta]) => {
              const val = scaled.minerals[key] ?? 0;
              const pct = Math.min(100, Math.round((val / meta.dv) * 100));
              return (
                <div key={key} className="p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.05]">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-semibold text-white">{meta.label}</span>
                    <span className="font-bold text-white">
                      {val} {meta.unit}{' '}
                      <span className="text-[11px] font-semibold text-[#36E6B5]">({pct}% DV)</span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#36E6B5]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Other Varieties */}
      {varieties.length > 0 && (
        <Card>
          <CardHeader
            title={`Explore More ${food.varietyGroup || ''} Varieties`}
            subtitle="Compare preparations, macros, and serving options"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {varieties.map((v) => (
              <div
                key={v._id}
                onClick={() => navigate(`/foods/${v._id}`)}
                className="cursor-pointer p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] hover:border-[#D6FF80]/45 transition-all flex items-center gap-3.5"
              >
                <SmartImage
                  src={v.imageUrl}
                  alt={v.name}
                  className="w-16 h-16 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">{v.name}</p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">{v.servingSize}</p>
                  <p className="text-[11px] font-semibold text-[#D6FF80] mt-1">
                    {v.calories} kcal • P {v.protein}g • F {v.fats}g
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
