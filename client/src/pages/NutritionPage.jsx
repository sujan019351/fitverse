import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, Plus, Pencil, Trash2, Utensils, Sparkles, Calendar, ArrowUpRight, History } from 'lucide-react';
import api from '../api/axios';
import { Card, CardHeader } from '../components/common/Card';
import SmartImage from '../components/common/SmartImage';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorAlert from '../components/common/ErrorAlert';

const MEAL_TYPES = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'morning_snack', label: 'Morning Snacks' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'evening_snack', label: 'Evening Snacks' },
  { id: 'dinner', label: 'Dinner' },
];

export default function NutritionPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [viewMode, setViewMode] = useState('today');
  const [mealHistory, setMealHistory] = useState([]);
  const [mealData, setMealData] = useState(null);
  const [foods, setFoods] = useState([]);
  const [recommended, setRecommended] = useState(null);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [dietFilter, setDietFilter] = useState('all');
  const [selectedMealType, setSelectedMealType] = useState('lunch');
  const [quantities, setQuantities] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Edit Meal Modal
  const [editingMeal, setEditingMeal] = useState(null);
  const [editForm, setEditForm] = useState({
    quantity: 1,
    mealType: 'lunch',
    date: '',
    foodName: '',
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
  });

  // Custom Food Modal
  const [customOpen, setCustomOpen] = useState(false);
  const [customForm, setCustomForm] = useState({
    foodName: '',
    mealType: 'lunch',
    servingSize: '1 bowl',
    quantity: 1,
    calories: 250,
    protein: 12,
    carbs: 30,
    fats: 8,
  });

  const loadNutrition = useCallback(async () => {
    try {
      setError('');
      const [mealsRes, foodsRes, recRes, histRes] = await Promise.all([
        api.get(`/meals?date=${date}`),
        api.get(
          `/foods?search=${encodeURIComponent(search)}&diet=${dietFilter === 'all' ? '' : dietFilter}`
        ),
        api.get(`/foods/recommended?date=${date}`),
        api.get('/meals/history?days=14'),
      ]);
      setMealData(mealsRes.data);
      setFoods(foodsRes.data.foods || []);
      setRecommended(recRes.data);
      setMealHistory(histRes.data.history || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load nutrition data.');
    } finally {
      setLoading(false);
    }
  }, [date, search, dietFilter]);

  useEffect(() => {
    loadNutrition();
  }, [loadNutrition]);

  const handleAddFood = async (food, mealTypeOverride) => {
    try {
      const qty = Number(quantities[food._id] || 1);
      await api.post('/meals', {
        foodItemId: food._id,
        mealType: mealTypeOverride || selectedMealType,
        quantity: qty,
        date,
      });
      await loadNutrition();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add food entry.');
    }
  };

  const handleAddCustomMeal = async (e) => {
    e.preventDefault();
    try {
      await api.post('/meals', { ...customForm, date });
      setCustomOpen(false);
      setCustomForm({
        foodName: '',
        mealType: 'lunch',
        servingSize: '1 bowl',
        quantity: 1,
        calories: 250,
        protein: 12,
        carbs: 30,
        fats: 8,
      });
      await loadNutrition();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add custom meal.');
    }
  };

  const handleUpdateMeal = async (e) => {
    e.preventDefault();
    if (!editingMeal) return;
    try {
      await api.put(`/meals/${editingMeal._id}`, editForm);
      setEditingMeal(null);
      await loadNutrition();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update meal.');
    }
  };

  const handleDeleteMeal = async (id) => {
    try {
      await api.delete(`/meals/${id}`);
      await loadNutrition();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete meal.');
    }
  };

  if (loading && !mealData) return <LoadingSpinner label="Loading Indian food database & meal logs..." />;

  const totals = mealData?.totals || { calories: 0, protein: 0, carbs: 0, fats: 0 };
  const targets = mealData?.targets || { calories: 2200, protein: 140, carbs: 250, fats: 70 };
  const grouped = mealData?.grouped || {
    breakfast: [],
    morning_snack: [],
    lunch: [],
    evening_snack: [],
    dinner: [],
  };

  const macroBars = [
    { label: 'Calories', value: totals.calories, target: targets.calories, unit: 'kcal', color: '#D6FF80' },
    { label: 'Protein', value: totals.protein, target: targets.protein, unit: 'g', color: '#36E6B5' },
    { label: 'Carbs', value: totals.carbs, target: targets.carbs, unit: 'g', color: '#60A5FA' },
    { label: 'Fats', value: totals.fats, target: targets.fats, unit: 'g', color: '#FBBF24' },
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Nutrition &amp; Indian Food Tracker</h2>
          <p className="text-xs text-zinc-400 mt-1">
            Search rice, dal, roti, paneer, eggs, chicken, curd &amp; track daily macros
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center bg-[#121316] border border-white/[0.08] rounded-xl p-1 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('today')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                viewMode === 'today' ? 'bg-[#D6FF80] text-[#050505]' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Daily Log
            </button>
            <button
              type="button"
              onClick={() => setViewMode('history')}
              className={`px-3 py-1.5 rounded-lg font-semibold inline-flex items-center gap-1.5 transition-all ${
                viewMode === 'history' ? 'bg-[#36E6B5] text-[#050505]' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <History className="w-3.5 h-3.5" /> 14-Day History ({mealHistory.length})
            </button>
          </div>
          <div className="flex items-center gap-2 bg-[#121316] border border-white/[0.08] rounded-2xl px-3 py-2">
            <Calendar className="w-4 h-4 text-[#D6FF80]" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-transparent text-xs text-white focus:outline-none"
            />
          </div>
          <button type="button" onClick={() => setCustomOpen(true)} className="fv-btn-primary">
            <Plus className="w-4 h-4" /> Custom Meal
          </button>
        </div>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {/* Macro Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {macroBars.map((m) => {
          const pct = Math.min(100, Math.round((m.value / Math.max(m.target, 1)) * 100));
          return (
            <Card key={m.label} className="p-4">
              <div className="flex items-center justify-between text-xs text-zinc-400 mb-1">
                <span>{m.label}</span>
                <span style={{ color: m.color }} className="font-semibold">
                  {pct}%
                </span>
              </div>
              <p className="text-xl font-extrabold text-white">
                {m.value}{' '}
                <span className="text-xs font-normal text-zinc-400">
                  / {m.target} {m.unit}
                </span>
              </p>
              <div className="h-1.5 rounded-full bg-white/[0.07] mt-3 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, backgroundColor: m.color }}
                />
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Food Database Search & Smart Recommendations */}
        <div className="xl:col-span-5 space-y-6">
          <Card>
            <CardHeader
              title="Food Search"
              subtitle="Select meal slot and add Indian foods"
              action={
                <select
                  value={selectedMealType}
                  onChange={(e) => setSelectedMealType(e.target.value)}
                  className="bg-[#0B0C0E] border border-white/[0.09] rounded-xl px-3 py-1.5 text-xs text-[#D6FF80] font-semibold focus:outline-none"
                >
                  {MEAL_TYPES.map((m) => (
                    <option key={m.id} value={m.id}>
                      Add to {m.label}
                    </option>
                  ))}
                </select>
              }
            />

            <div className="flex gap-2 mb-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search roti, paneer, dal, eggs..."
                  className="fv-input pl-10 py-2 text-xs"
                />
              </div>
              <select
                value={dietFilter}
                onChange={(e) => setDietFilter(e.target.value)}
                className="bg-[#0B0C0E] border border-white/[0.09] rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none"
              >
                <option value="all">All</option>
                <option value="vegetarian">Veg</option>
                <option value="vegan">Vegan</option>
              </select>
            </div>

            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {foods.map((food) => (
                <div
                  key={food._id}
                  className="p-3 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] flex items-center justify-between gap-2.5"
                >
                  <div
                    onClick={() => navigate(`/foods/${food._id}`)}
                    className="flex items-center gap-2.5 min-w-0 cursor-pointer group"
                  >
                    <SmartImage
                      src={food.imageUrl}
                      alt={food.name}
                      className="w-10 h-10 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate group-hover:text-[#D6FF80] transition-colors">
                        {food.name}
                      </p>
                      <p className="text-[11px] text-zinc-400 truncate">
                        {food.servingSize} •{' '}
                        <span className="text-[#D6FF80] font-semibold">{food.calories} kcal</span> • P{' '}
                        {food.protein}g / C {food.carbs}g / F {food.fats}g
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <input
                      type="number"
                      min="0.5"
                      step="0.5"
                      value={quantities[food._id] ?? 1}
                      onChange={(e) =>
                        setQuantities((q) => ({ ...q, [food._id]: e.target.value }))
                      }
                      className="w-14 bg-[#141519] border border-white/10 rounded-lg px-2 py-1 text-xs text-center text-white"
                      title="Servings"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddFood(food)}
                      className="p-2 rounded-xl bg-[#D6FF80] text-[#050505] hover:bg-[#e5ffad] transition-colors"
                      title="Add food"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Smart Recommendations */}
          <Card>
            <CardHeader
              title="Recommended for Remaining Targets"
              subtitle={`${recommended?.remainingCalories ?? 0} kcal & ${
                recommended?.remainingProtein ?? 0
              }g protein left`}
              badge={<Sparkles className="w-4 h-4 text-[#36E6B5]" />}
            />
            <div className="space-y-2">
              {(recommended?.recommendations || []).map((food) => (
                <div
                  key={food._id}
                  className="p-3 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] flex items-center justify-between gap-2.5"
                >
                  <div
                    onClick={() => navigate(`/foods/${food._id}`)}
                    className="flex items-center gap-2.5 min-w-0 cursor-pointer"
                  >
                    <SmartImage
                      src={food.imageUrl}
                      alt={food.name}
                      className="w-10 h-10 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{food.name}</p>
                      <p className="text-[11px] text-zinc-400">
                        {food.suggestedQuantity ? `${food.suggestedQuantity}× (${food.suggestedCalories} kcal)` : `${food.calories} kcal`} •{' '}
                        <span className="text-[#36E6B5]">
                          +{food.suggestedProtein ?? food.protein}g protein
                        </span>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await api.post('/meals', {
                        foodItemId: food._id,
                        mealType: 'evening_snack',
                        quantity: food.suggestedQuantity || 1,
                        date,
                      });
                      await loadNutrition();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-[#36E6B5] hover:text-[#050505] text-xs font-semibold transition-all shrink-0"
                  >
                    + Add {food.suggestedQuantity ? `${food.suggestedQuantity}×` : ''}
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-3 border-t border-white/[0.06] flex justify-between items-center text-xs">
              <button
                type="button"
                onClick={() => navigate('/foods')}
                className="text-[#D6FF80] hover:underline inline-flex items-center gap-1"
              >
                Explore All Foods <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/diet-planner')}
                className="text-[#36E6B5] hover:underline inline-flex items-center gap-1"
              >
                Smart Diet Planner <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </Card>
        </div>

        {/* Right: Daily Meal Logs OR Multi-Day Meal History */}
        <div className="xl:col-span-7 space-y-4">
          {viewMode === 'history' ? (
            <Card>
              <CardHeader
                title="14-Day Meal History"
                subtitle="Review, edit, or manage previously recorded meals across days"
                badge={<History className="w-4 h-4 text-[#36E6B5]" />}
              />
              {mealHistory.length === 0 ? (
                <p className="text-xs text-zinc-500 py-6 text-center">No meals logged in the past 14 days.</p>
              ) : (
                <div className="space-y-4 max-h-[720px] overflow-y-auto pr-1">
                  {mealHistory.map((dayGroup) => (
                    <div
                      key={dayGroup.date}
                      className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/[0.06]">
                        <button
                          type="button"
                          onClick={() => {
                            setDate(dayGroup.date);
                            setViewMode('today');
                          }}
                          className="text-xs font-extrabold text-[#D6FF80] hover:underline flex items-center gap-1.5"
                        >
                          <Calendar className="w-3.5 h-3.5" /> {dayGroup.date}
                        </button>
                        <div className="text-[11px] text-zinc-300 flex flex-wrap gap-3">
                          <span className="text-white font-bold">{dayGroup.totals.calories} kcal</span>
                          <span className="text-[#36E6B5]">P {dayGroup.totals.protein}g</span>
                          <span>C {dayGroup.totals.carbs}g</span>
                          <span>F {dayGroup.totals.fats}g</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {dayGroup.meals.map((entry) => (
                          <div
                            key={entry._id}
                            className="p-2.5 rounded-xl bg-[#121316] border border-white/[0.05] flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-white truncate">
                                {entry.foodName}{' '}
                                <span className="text-zinc-400 font-normal">
                                  ({entry.mealType.replace('_', ' ')}) × {entry.quantity}
                                </span>
                              </p>
                              <p className="text-[11px] text-zinc-400">
                                {entry.calories} kcal • P {entry.protein}g • C {entry.carbs}g • F {entry.fats}g
                              </p>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingMeal(entry);
                                  setEditForm({
                                    quantity: entry.quantity,
                                    mealType: entry.mealType,
                                    date: entry.date,
                                    foodName: entry.foodName,
                                    calories: entry.calories,
                                    protein: entry.protein,
                                    carbs: entry.carbs,
                                    fats: entry.fats,
                                  });
                                }}
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.07]"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteMeal(entry._id)}
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          ) : (
            MEAL_TYPES.map((slot) => {
            const entries = grouped[slot.id] || [];
            const slotCalories = entries.reduce((s, e) => s + (e.calories || 0), 0);
            return (
              <Card key={slot.id}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-[#D6FF80]/10 text-[#D6FF80]">
                      <Utensils className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">{slot.label}</h3>
                      <p className="text-[11px] text-zinc-400">{entries.length} items</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-[#36E6B5]">
                    {Math.round(slotCalories)} kcal
                  </span>
                </div>

                {entries.length === 0 ? (
                  <p className="text-xs text-zinc-500 py-3 border-t border-white/[0.05]">
                    No entries logged for {slot.label.toLowerCase()}.
                  </p>
                ) : (
                  <div className="space-y-2 border-t border-white/[0.05] pt-3">
                    {entries.map((entry) => (
                      <div
                        key={entry._id}
                        className="p-3 rounded-2xl bg-[#0B0C0E] border border-white/[0.05] flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">
                            {entry.foodName}{' '}
                            <span className="text-zinc-400 font-normal">
                              × {entry.quantity} ({entry.servingSize})
                            </span>
                          </p>
                          <p className="text-[11px] text-zinc-400 mt-0.5">
                            {entry.calories} kcal • P {entry.protein}g • C {entry.carbs}g • F{' '}
                            {entry.fats}g
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMeal(entry);
                              setEditForm({
                                quantity: entry.quantity,
                                mealType: entry.mealType,
                                date: entry.date,
                                foodName: entry.foodName,
                                calories: entry.calories,
                                protein: entry.protein,
                                carbs: entry.carbs,
                                fats: entry.fats,
                              });
                            }}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.07]"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMeal(entry._id)}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            );
          })
          )}
        </div>
      </div>

      {/* Edit Meal Modal */}
      <Modal
        isOpen={Boolean(editingMeal)}
        onClose={() => setEditingMeal(null)}
        title="Edit Food Entry"
        subtitle={editingMeal?.foodName}
      >
        <form onSubmit={handleUpdateMeal} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Servings</label>
              <input
                type="number"
                step="0.25"
                min="0.25"
                required
                value={editForm.quantity}
                onChange={(e) => setEditForm((f) => ({ ...f, quantity: Number(e.target.value) }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Date</label>
              <input
                type="date"
                value={editForm.date || date}
                onChange={(e) => setEditForm((f) => ({ ...f, date: e.target.value }))}
                className="fv-input"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Meal Slot</label>
            <select
              value={editForm.mealType}
              onChange={(e) => setEditForm((f) => ({ ...f, mealType: e.target.value }))}
              className="fv-input"
            >
              {MEAL_TYPES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          {editingMeal && !editingMeal.foodItem && (
            <div className="space-y-3 pt-2 border-t border-white/[0.06]">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Custom Food Name</label>
                <input
                  type="text"
                  value={editForm.foodName}
                  onChange={(e) => setEditForm((f) => ({ ...f, foodName: e.target.value }))}
                  className="fv-input"
                />
              </div>
              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="block text-[10px] text-zinc-400 mb-1">kcal</label>
                  <input
                    type="number"
                    value={editForm.calories}
                    onChange={(e) => setEditForm((f) => ({ ...f, calories: Number(e.target.value) }))}
                    className="fv-input px-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-400 mb-1">Protein</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editForm.protein}
                    onChange={(e) => setEditForm((f) => ({ ...f, protein: Number(e.target.value) }))}
                    className="fv-input px-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-400 mb-1">Carbs</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editForm.carbs}
                    onChange={(e) => setEditForm((f) => ({ ...f, carbs: Number(e.target.value) }))}
                    className="fv-input px-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-400 mb-1">Fats</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editForm.fats}
                    onChange={(e) => setEditForm((f) => ({ ...f, fats: Number(e.target.value) }))}
                    className="fv-input px-2 text-xs"
                  />
                </div>
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditingMeal(null)} className="fv-btn-ghost">
              Cancel
            </button>
            <button type="submit" className="fv-btn-primary">
              Update Entry
            </button>
          </div>
        </form>
      </Modal>

      {/* Custom Meal Modal */}
      <Modal
        isOpen={customOpen}
        onClose={() => setCustomOpen(false)}
        title="Add Custom Food"
        subtitle="Log home-cooked or custom meals with macros"
      >
        <form onSubmit={handleAddCustomMeal} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Food Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Rajma Chawal"
                value={customForm.foodName}
                onChange={(e) => setCustomForm((f) => ({ ...f, foodName: e.target.value }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Meal Slot</label>
              <select
                value={customForm.mealType}
                onChange={(e) => setCustomForm((f) => ({ ...f, mealType: e.target.value }))}
                className="fv-input"
              >
                {MEAL_TYPES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Serving Size</label>
              <input
                type="text"
                value={customForm.servingSize}
                onChange={(e) => setCustomForm((f) => ({ ...f, servingSize: e.target.value }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Calories</label>
              <input
                type="number"
                required
                value={customForm.calories}
                onChange={(e) => setCustomForm((f) => ({ ...f, calories: e.target.value }))}
                className="fv-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Protein (g)</label>
              <input
                type="number"
                step="0.1"
                value={customForm.protein}
                onChange={(e) => setCustomForm((f) => ({ ...f, protein: e.target.value }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Carbs (g)</label>
              <input
                type="number"
                step="0.1"
                value={customForm.carbs}
                onChange={(e) => setCustomForm((f) => ({ ...f, carbs: e.target.value }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Fats (g)</label>
              <input
                type="number"
                step="0.1"
                value={customForm.fats}
                onChange={(e) => setCustomForm((f) => ({ ...f, fats: e.target.value }))}
                className="fv-input"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCustomOpen(false)} className="fv-btn-ghost">
              Cancel
            </button>
            <button type="submit" className="fv-btn-primary">
              Add Meal
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
