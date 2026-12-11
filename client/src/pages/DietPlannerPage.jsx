import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  Sparkles,
  RefreshCw,
  Save,
  ArrowLeftRight,
  Trash2,
  CheckCircle2,
  CalendarPlus,
  Utensils,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader } from '../components/common/Card';
import SmartImage from '../components/common/SmartImage';
import StatBadge from '../components/common/StatBadge';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorAlert from '../components/common/ErrorAlert';

const MEAL_SLOTS = [
  { id: 'breakfast', label: 'Breakfast', timeHint: '8:00 AM' },
  { id: 'morning_snack', label: 'Morning Snacks', timeHint: '11:00 AM' },
  { id: 'lunch', label: 'Lunch', timeHint: '1:30 PM' },
  { id: 'evening_snack', label: 'Evening Snacks', timeHint: '5:00 PM' },
  { id: 'dinner', label: 'Dinner', timeHint: '8:00 PM' },
];

const GOALS = [
  'Lean Body / Body Recomposition',
  'Muscle Building',
  'Fat Loss',
  'Weight Gain',
  'General Fitness',
];

const DIETS = ['Balanced', 'Vegetarian', 'Non-Vegetarian', 'Eggetarian', 'Vegan'];

function computePlanTotals(meals) {
  const totals = { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 };
  for (const slot of MEAL_SLOTS) {
    for (const item of meals?.[slot.id] || []) {
      totals.calories += item.calories || 0;
      totals.protein += item.protein || 0;
      totals.carbs += item.carbs || 0;
      totals.fats += item.fats || 0;
      totals.fiber += item.fiber || 0;
    }
  }
  return {
    calories: Math.round(totals.calories),
    protein: Number(totals.protein.toFixed(1)),
    carbs: Number(totals.carbs.toFixed(1)),
    fats: Number(totals.fats.toFixed(1)),
    fiber: Number(totals.fiber.toFixed(1)),
  };
}

export default function DietPlannerPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [savedPlans, setSavedPlans] = useState([]);
  const [activePlan, setActivePlan] = useState(null);
  const [fitnessGoal, setFitnessGoal] = useState(user?.fitnessGoal || 'Muscle Building');
  const [dietaryPreference, setDietaryPreference] = useState(user?.dietaryPreference || 'Balanced');
  const [biometrics, setBiometrics] = useState({
    weight: user?.currentWeight || 74,
    height: user?.height || 175,
    age: user?.age || 26,
    activityLevel: user?.activityLevel || 'moderate',
    calorieTarget: '',
  });
  const [showBioControls, setShowBioControls] = useState(false);

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  // Replace Food Modal
  const [replaceTarget, setReplaceTarget] = useState(null); // { slotId, index, item }
  const [replaceOptions, setReplaceOptions] = useState([]);
  const [loadingReplace, setLoadingReplace] = useState(false);

  const loadSavedPlans = useCallback(async () => {
    try {
      setError('');
      const { data } = await api.get('/diet-plans');
      const list = data.plans || [];
      setSavedPlans(list);
      if (list.length > 0) {
        setActivePlan(list[0]);
      } else {
        const gen = await api.post('/diet-plans/generate', {
          fitnessGoal: user?.fitnessGoal,
          dietaryPreference: user?.dietaryPreference,
          save: true,
        });
        setActivePlan(gen.data.plan);
        setSavedPlans([gen.data.plan]);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load diet plans.');
    } finally {
      setLoading(false);
    }
  }, [user?.fitnessGoal, user?.dietaryPreference]);

  useEffect(() => {
    loadSavedPlans();
  }, [loadSavedPlans]);

  const handleGenerateNew = async () => {
    setGenerating(true);
    setError('');
    setStatusMsg('');
    try {
      const { data } = await api.post('/diet-plans/generate', {
        fitnessGoal,
        dietaryPreference,
        weight: Number(biometrics.weight) || undefined,
        height: Number(biometrics.height) || undefined,
        age: Number(biometrics.age) || undefined,
        activityLevel: biometrics.activityLevel,
        calorieTarget: biometrics.calorieTarget ? Number(biometrics.calorieTarget) : undefined,
        save: false,
        variantSeed: Math.floor(Math.random() * 1000),
      });
      setActivePlan(data.plan);
      setStatusMsg(
        `Generated personalized ${data.plan?.targets?.calories || ''} kcal plan for your biometrics! Adjust portions or click Save Plan.`
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Could not generate diet plan.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSavePlan = async () => {
    if (!activePlan) return;
    setSaving(true);
    setError('');
    setStatusMsg('');
    try {
      if (activePlan._id) {
        const { data } = await api.put(`/diet-plans/${activePlan._id}`, {
          title: activePlan.title,
          meals: activePlan.meals,
          isActive: true,
        });
        setActivePlan(data.plan);
        setStatusMsg('Saved updates to your MongoDB diet plan!');
      } else {
        const { data } = await api.post('/diet-plans', {
          ...activePlan,
          isActive: true,
        });
        setActivePlan(data.plan);
        setStatusMsg('New personalized diet plan saved to MongoDB!');
      }
      const listRes = await api.get('/diet-plans');
      setSavedPlans(listRes.data.plans || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save diet plan.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuantityChange = (slotId, index, newQtyRaw) => {
    const newQty = Math.max(0.25, Math.min(6, Number(newQtyRaw) || 0.25));
    setActivePlan((prev) => {
      if (!prev) return prev;
      const updatedSlot = [...(prev.meals[slotId] || [])];
      const item = updatedSlot[index];
      if (!item) return prev;

      const baseCals = item.baseCalories || item.calories / (item.quantity || 1);
      const baseP = item.baseProtein ?? item.protein / (item.quantity || 1);
      const baseC = item.baseCarbs ?? item.carbs / (item.quantity || 1);
      const baseF = item.baseFats ?? item.fats / (item.quantity || 1);
      const baseFib = item.baseFiber ?? (item.fiber || 0) / (item.quantity || 1);

      updatedSlot[index] = {
        ...item,
        quantity: newQty,
        baseCalories: baseCals,
        baseProtein: baseP,
        baseCarbs: baseC,
        baseFats: baseF,
        baseFiber: baseFib,
        calories: Math.round(baseCals * newQty),
        protein: Number((baseP * newQty).toFixed(1)),
        carbs: Number((baseC * newQty).toFixed(1)),
        fats: Number((baseF * newQty).toFixed(1)),
        fiber: Number((baseFib * newQty).toFixed(1)),
      };

      const nextMeals = { ...prev.meals, [slotId]: updatedSlot };
      return {
        ...prev,
        meals: nextMeals,
        totals: computePlanTotals(nextMeals),
      };
    });
  };

  const handleOpenReplace = async (slotId, index, item) => {
    setReplaceTarget({ slotId, index, item });
    setLoadingReplace(true);
    try {
      const { data } = await api.post('/diet-plans/replace-options', {
        slot: slotId,
        currentFoodId: item.foodItem,
        dietaryPreference,
      });
      setReplaceOptions(data.options || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load replacement foods.');
    } finally {
      setLoadingReplace(false);
    }
  };

  const handleSelectReplacement = (food) => {
    if (!replaceTarget) return;
    const { slotId, index, item } = replaceTarget;
    const targetCals = item.calories || 200;
    const qty = Math.max(0.5, Math.min(3, Math.round((targetCals / Math.max(food.calories, 40)) * 4) / 4));

    const replacement = {
      foodItem: food._id,
      foodName: food.name,
      imageUrl: food.imageUrl || '',
      category: food.category || '',
      servingSize: food.servingSize || '100g',
      servingGrams: food.servingGrams || 100,
      quantity: qty,
      baseCalories: food.calories,
      baseProtein: food.protein,
      baseCarbs: food.carbs,
      baseFats: food.fats,
      baseFiber: food.fiber || 0,
      calories: Math.round(food.calories * qty),
      protein: Number((food.protein * qty).toFixed(1)),
      carbs: Number((food.carbs * qty).toFixed(1)),
      fats: Number((food.fats * qty).toFixed(1)),
      fiber: Number(((food.fiber || 0) * qty).toFixed(1)),
    };

    setActivePlan((prev) => {
      const updatedSlot = [...(prev.meals[slotId] || [])];
      updatedSlot[index] = replacement;
      const nextMeals = { ...prev.meals, [slotId]: updatedSlot };
      return { ...prev, meals: nextMeals, totals: computePlanTotals(nextMeals) };
    });
    setReplaceTarget(null);
  };

  const handleRegenerateSlot = async (slotId) => {
    if (!activePlan) return;
    try {
      const currentFoodIds = (activePlan.meals[slotId] || []).map((i) => i.foodItem).filter(Boolean);
      const { data } = await api.post('/diet-plans/regenerate-slot', {
        slot: slotId,
        currentFoodIds,
        dietaryPreference,
        fitnessGoal,
      });
      setActivePlan((prev) => {
        const nextMeals = { ...prev.meals, [slotId]: data.items || [] };
        return { ...prev, meals: nextMeals, totals: computePlanTotals(nextMeals) };
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to regenerate meal slot.');
    }
  };

  const handleLogPlanToToday = async () => {
    if (!activePlan) return;
    try {
      let planId = activePlan._id;
      if (!planId) {
        const saved = await api.post('/diet-plans', { ...activePlan, isActive: true });
        planId = saved.data.plan._id;
        setActivePlan(saved.data.plan);
      }
      const { data } = await api.post(`/diet-plans/${planId}/log-day`, {});
      setStatusMsg(`Logged ${data.loggedCount} foods from this plan into today's Nutrition Log!`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not log diet plan.');
    }
  };

  const handleDeletePlan = async (id) => {
    try {
      await api.delete(`/diet-plans/${id}`);
      const next = savedPlans.filter((p) => p._id !== id);
      setSavedPlans(next);
      if (activePlan?._id === id) {
        setActivePlan(next[0] || null);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete plan.');
    }
  };

  if (loading) return <LoadingSpinner label="Generating your personalized 5-meal diet plan..." />;

  const totals = activePlan?.totals || { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 };
  const targets = activePlan?.targets || {
    calories: user?.dailyCalorieTarget || 2200,
    protein: user?.proteinTarget || 140,
    carbs: user?.carbsTarget || 250,
    fats: user?.fatTarget || 70,
    fiber: user?.fiberTarget || 30,
  };

  const macroChartData = [
    { name: 'Protein (g)', Planned: totals.protein, Target: targets.protein },
    { name: 'Carbs (g)', Planned: totals.carbs, Target: targets.carbs },
    { name: 'Fats (g)', Planned: totals.fats, Target: targets.fats },
    { name: 'Fiber (g)', Planned: totals.fiber, Target: targets.fiber },
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">
            Smart <span className="text-[#D6FF80]">Diet Plan Generator</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            5-meal daily plans tailored to your biometrics, fitness goal &amp; dietary preference
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={fitnessGoal}
            onChange={(e) => setFitnessGoal(e.target.value)}
            className="bg-[#121316] border border-white/[0.09] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
          >
            {GOALS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <select
            value={dietaryPreference}
            onChange={(e) => setDietaryPreference(e.target.value)}
            className="bg-[#121316] border border-white/[0.09] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
          >
            {DIETS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowBioControls((s) => !s)}
            className="fv-btn-ghost text-xs"
          >
            {showBioControls ? 'Hide Biometrics' : 'Customize Biometrics & kcal'}
          </button>

          <button
            type="button"
            onClick={handleGenerateNew}
            disabled={generating}
            className="fv-btn-teal text-xs"
          >
            <Sparkles className="w-4 h-4" />
            {generating ? 'Generating...' : 'Generate Plan'}
          </button>

          <button
            type="button"
            onClick={handleSavePlan}
            disabled={saving || !activePlan}
            className="fv-btn-primary text-xs"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Plan'}
          </button>
        </div>
      </div>

      {showBioControls && (
        <Card className="p-5 border-[#D6FF80]/25">
          <CardHeader
            title="Biometric & Calorie Parameters"
            subtitle="Customize weight, height, age, activity level, or override daily calorie requirements before generating"
          />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Weight (kg)</label>
              <input
                type="number"
                step="0.5"
                min={30}
                max={250}
                value={biometrics.weight}
                onChange={(e) => setBiometrics((b) => ({ ...b, weight: e.target.value }))}
                className="fv-input py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Height (cm)</label>
              <input
                type="number"
                min={120}
                max={240}
                value={biometrics.height}
                onChange={(e) => setBiometrics((b) => ({ ...b, height: e.target.value }))}
                className="fv-input py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Age (yrs)</label>
              <input
                type="number"
                min={14}
                max={100}
                value={biometrics.age}
                onChange={(e) => setBiometrics((b) => ({ ...b, age: e.target.value }))}
                className="fv-input py-2 text-xs"
              />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-[11px] text-zinc-400 mb-1">Activity Level</label>
              <select
                value={biometrics.activityLevel}
                onChange={(e) => setBiometrics((b) => ({ ...b, activityLevel: e.target.value }))}
                className="fv-input py-2 text-xs"
              >
                <option value="sedentary">Sedentary</option>
                <option value="light">Lightly Active</option>
                <option value="moderate">Moderate</option>
                <option value="active">Very Active</option>
                <option value="very_active">Athlete</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Custom kcal (opt)</label>
              <input
                type="number"
                min={1000}
                max={6000}
                placeholder={`Auto (${user?.dailyCalorieTarget || 2200})`}
                value={biometrics.calorieTarget}
                onChange={(e) => setBiometrics((b) => ({ ...b, calorieTarget: e.target.value }))}
                className="fv-input py-2 text-xs"
              />
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={handleGenerateNew}
                disabled={generating}
                className="fv-btn-primary py-2 text-xs w-full"
              >
                <Sparkles className="w-3.5 h-3.5" /> Apply &amp; Generate
              </button>
            </div>
          </div>
        </Card>
      )}

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {statusMsg && (
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#36E6B5]/15 border border-[#36E6B5]/35 px-4 py-3 text-sm text-[#36E6B5]">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" /> {statusMsg}
          </span>
          <button
            type="button"
            onClick={() => navigate('/nutrition')}
            className="text-xs font-bold underline"
          >
            Go to Meal Log
          </button>
        </div>
      )}

      {/* Daily Nutritional Intake vs Targets */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <Card className="xl:col-span-7">
          <CardHeader
            title="Daily Plan Intake vs Your Targets"
            subtitle={activePlan?.title || 'Personalized Daily Nutrition'}
            action={
              <button
                type="button"
                onClick={handleLogPlanToToday}
                className="px-3 py-1.5 rounded-xl bg-[#D6FF80]/15 text-[#D6FF80] hover:bg-[#D6FF80] hover:text-[#050505] text-xs font-bold inline-flex items-center gap-1.5 transition-all"
              >
                <CalendarPlus className="w-3.5 h-3.5" /> Log All to Today
              </button>
            }
          />

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: 'Calories', val: totals.calories, target: targets.calories, unit: 'kcal', color: '#D6FF80' },
              { label: 'Protein', val: totals.protein, target: targets.protein, unit: 'g', color: '#36E6B5' },
              { label: 'Carbs', val: totals.carbs, target: targets.carbs, unit: 'g', color: '#60A5FA' },
              { label: 'Fats', val: totals.fats, target: targets.fats, unit: 'g', color: '#FBBF24' },
              { label: 'Fiber', val: totals.fiber, target: targets.fiber, unit: 'g', color: '#C084FC' },
            ].map((m) => {
              const pct = Math.min(100, Math.round((m.val / Math.max(m.target, 1)) * 100));
              return (
                <div key={m.label} className="p-3 rounded-2xl bg-[#0B0C0E] border border-white/[0.06]">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400">
                    <span>{m.label}</span>
                    <span style={{ color: m.color }} className="font-bold">
                      {pct}%
                    </span>
                  </div>
                  <p className="text-base font-extrabold text-white mt-1">
                    {m.val}
                    <span className="text-[10px] font-normal text-zinc-500">
                      /{m.target} {m.unit}
                    </span>
                  </p>
                  <div className="h-1.5 rounded-full bg-white/[0.06] mt-2 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: m.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="xl:col-span-5">
          <CardHeader title="Planned vs Target Macros" subtitle="Grams comparison" />
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={macroChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" tick={{ fill: '#a1a1aa', fontSize: 11 }} />
                <YAxis tick={{ fill: '#71717a', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#141519',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="Planned" fill="#D6FF80" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Target" fill="#36E6B5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* 5 Meal Slots */}
      {activePlan && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {MEAL_SLOTS.map((slot) => {
            const items = activePlan.meals?.[slot.id] || [];
            const slotCals = Math.round(items.reduce((s, i) => s + (i.calories || 0), 0));
            const slotP = Number(items.reduce((s, i) => s + (i.protein || 0), 0).toFixed(1));
            const slotC = Number(items.reduce((s, i) => s + (i.carbs || 0), 0).toFixed(1));
            const slotF = Number(items.reduce((s, i) => s + (i.fats || 0), 0).toFixed(1));

            return (
              <Card key={slot.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/[0.06]">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-[#D6FF80]/15 text-[#D6FF80]">
                        <Utensils className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white">{slot.label}</h3>
                        <p className="text-[11px] text-zinc-400">
                          {slot.timeHint} • {slotCals} kcal • P {slotP}g / C {slotC}g / F {slotF}g
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRegenerateSlot(slot.id)}
                      className="px-2.5 py-1.5 rounded-xl bg-white/[0.05] hover:bg-[#36E6B5]/20 hover:text-[#36E6B5] text-xs font-semibold text-zinc-300 inline-flex items-center gap-1 transition-all"
                      title="Generate alternative foods for this meal"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Swap Meal
                    </button>
                  </div>

                  <div className="space-y-3">
                    {items.map((item, idx) => (
                      <div
                        key={item._id || `${slot.id}-${idx}`}
                        className="p-3 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <SmartImage
                            src={item.imageUrl}
                            alt={item.foodName}
                            className="w-14 h-14 rounded-xl object-cover shrink-0 cursor-pointer"
                          />
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => item.foodItem && navigate(`/foods/${item.foodItem}`)}
                              className="text-xs font-bold text-white hover:text-[#D6FF80] text-left truncate block max-w-full"
                            >
                              {item.foodName}
                            </button>
                            <p className="text-[11px] text-zinc-400 mt-0.5">
                              {item.servingSize} •{' '}
                              <span className="text-[#D6FF80] font-semibold">
                                {item.calories} kcal
                              </span>
                            </p>
                            <p className="text-[10px] text-zinc-500 mt-0.5">
                              P {item.protein}g • C {item.carbs}g • F {item.fats}g
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="flex items-center bg-[#141519] border border-white/10 rounded-xl px-2 py-1">
                            <span className="text-[10px] text-zinc-500 mr-1.5">Qty</span>
                            <input
                              type="number"
                              min="0.25"
                              max="6"
                              step="0.25"
                              value={item.quantity}
                              onChange={(e) => handleQuantityChange(slot.id, idx, e.target.value)}
                              className="w-12 bg-transparent text-xs font-bold text-white text-center focus:outline-none"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => handleOpenReplace(slot.id, idx, item)}
                            className="p-2 rounded-xl bg-white/[0.05] hover:bg-[#D6FF80] hover:text-[#050505] text-zinc-300 transition-colors"
                            title="Replace this food item"
                          >
                            <ArrowLeftRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Saved Plans History */}
      {savedPlans.length > 0 && (
        <Card>
          <CardHeader
            title="Saved Diet Plans"
            subtitle="Switch between your saved plans in MongoDB"
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {savedPlans.map((plan) => {
              const selected = activePlan?._id === plan._id;
              return (
                <div
                  key={plan._id}
                  onClick={() => setActivePlan(plan)}
                  className={`cursor-pointer p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                    selected
                      ? 'bg-[#D6FF80]/10 border-[#D6FF80]'
                      : 'bg-[#0B0C0E] border-white/[0.06] hover:border-white/20'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <StatBadge label={plan.dietaryPreference} variant="teal" />
                      {selected && <StatBadge label="Active" variant="lime" />}
                    </div>
                    <p className="text-xs font-bold text-white truncate">{plan.title}</p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      {plan.totals?.calories} kcal • P {plan.totals?.protein}g
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeletePlan(plan._id);
                    }}
                    className="p-2 rounded-xl text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10"
                    title="Delete saved plan"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Replace Food Modal */}
      <Modal
        isOpen={Boolean(replaceTarget)}
        onClose={() => setReplaceTarget(null)}
        title={`Replace ${replaceTarget?.item?.foodName || 'Food'}`}
        subtitle="Smart macro-matched alternatives for your dietary preference"
        maxWidth="max-w-2xl"
      >
        {loadingReplace ? (
          <LoadingSpinner label="Finding smart food alternatives..." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {replaceOptions.map((food) => (
              <button
                key={food._id}
                type="button"
                onClick={() => handleSelectReplacement(food)}
                className="p-3 rounded-2xl bg-[#0B0C0E] border border-white/[0.07] hover:border-[#D6FF80] text-left flex items-center gap-3 transition-all"
              >
                <SmartImage
                  src={food.imageUrl}
                  alt={food.name}
                  className="w-14 h-14 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">{food.name}</p>
                  <p className="text-[11px] text-zinc-400">{food.servingSize}</p>
                  <p className="text-[11px] text-[#36E6B5] font-semibold mt-0.5">
                    {food.calories} kcal • P {food.protein}g • C {food.carbs}g
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
