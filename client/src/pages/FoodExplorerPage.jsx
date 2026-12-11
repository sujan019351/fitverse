import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  Sparkles,
  Plus,
  ArrowRight,
  Database,
  Check,
  Leaf,
  Flame,
  Download,
} from 'lucide-react';
import api from '../api/axios';
import { Card, CardHeader } from '../components/common/Card';
import SmartImage from '../components/common/SmartImage';
import StatBadge from '../components/common/StatBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorAlert from '../components/common/ErrorAlert';

const CATEGORIES = [
  'All',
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
  'Beverage',
];

const MEAL_SLOTS = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'morning_snack', label: 'Morning Snacks' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'evening_snack', label: 'Evening Snacks' },
  { id: 'dinner', label: 'Dinner' },
];

export default function FoodExplorerPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [diet, setDiet] = useState('all');
  const [foods, setFoods] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [varietiesHint, setVarietiesHint] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const [recommended, setRecommended] = useState(null);
  const [selectedMealSlot, setSelectedMealSlot] = useState('lunch');
  const [servingMultiplier, setServingMultiplier] = useState(1);
  const [loggedMap, setLoggedMap] = useState({});

  const [usdaResults, setUsdaResults] = useState([]);
  const [usdaLive, setUsdaLive] = useState(null);
  const [usdaNote, setUsdaNote] = useState('');
  const [usdaLoading, setUsdaLoading] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const searchBoxRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const loadFoods = useCallback(async () => {
    try {
      setError('');
      const params = new URLSearchParams();
      if (query.trim()) params.set('search', query.trim());
      if (category !== 'All') params.set('category', category);
      if (diet !== 'all') params.set('diet', diet);

      const [foodsRes, recRes] = await Promise.all([
        api.get(`/foods?${params.toString()}`),
        api.get('/foods/recommended'),
      ]);
      setFoods(foodsRes.data.foods || []);
      setRecommended(recRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load food catalog.');
    } finally {
      setLoading(false);
    }
  }, [query, category, diet]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadFoods();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadFoods]);

  // Autocomplete API
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 1) {
      setSuggestions([]);
      setVarietiesHint([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get(`/foods/autocomplete?q=${encodeURIComponent(trimmed)}`);
        setSuggestions(data.suggestions || []);
        setVarietiesHint(data.varieties || []);
      } catch {
        // ignore transient errors
      }
    }, 160);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSearchUsda = async () => {
    if (query.trim().length < 2) {
      setError('Enter at least 2 characters to search USDA FoodData Central.');
      return;
    }
    setUsdaLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/foods/usda/search?q=${encodeURIComponent(query.trim())}`);
      setUsdaResults(data.foods || []);
      setUsdaLive(data.usdaLive);
      setUsdaNote(data.note || '');
    } catch (err) {
      setError(err.response?.data?.message || 'USDA search failed.');
    } finally {
      setUsdaLoading(false);
    }
  };

  const handleImportUsda = async (usdaFood) => {
    try {
      const { data } = await api.post('/foods/usda/import', {
        fdcId: usdaFood.usdaFdcId,
        foodData: usdaFood,
      });
      if (data.food?._id) {
        navigate(`/foods/${data.food._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to import USDA food.');
    }
  };

  const handleQuickAddMeal = async (food, e, qtyOverride = 1) => {
    e?.stopPropagation();
    try {
      await api.post('/meals', {
        foodItemId: food._id,
        mealType: selectedMealSlot,
        quantity: qtyOverride,
      });
      setLoggedMap((prev) => ({ ...prev, [food._id]: true }));
      const recRes = await api.get('/foods/recommended');
      setRecommended(recRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not log food.');
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">
            Smart <span className="text-[#D6FF80]">Food Explorer</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            USDA FoodData Central &amp; IFCT verified database — macros, fiber, sugar, vitamins A-K &amp; minerals
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 bg-[#121316] border border-white/[0.09] rounded-xl p-1 text-xs">
            <span className="text-[11px] text-zinc-400 px-2">Serving:</span>
            {[0.5, 1, 1.5, 2].map((mult) => (
              <button
                key={mult}
                type="button"
                onClick={() => setServingMultiplier(mult)}
                className={`px-2 py-1 rounded-lg font-bold transition-all ${
                  servingMultiplier === mult
                    ? 'bg-[#D6FF80] text-[#050505]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {mult}×
              </button>
            ))}
          </div>
          <span className="text-xs text-zinc-400">Quick log to:</span>
          <select
            value={selectedMealSlot}
            onChange={(e) => setSelectedMealSlot(e.target.value)}
            className="bg-[#121316] border border-white/[0.09] rounded-xl px-3 py-2 text-xs text-[#D6FF80] font-semibold focus:outline-none"
          >
            {MEAL_SLOTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {/* Search + Autocomplete + USDA Lookup */}
      <Card className="p-5">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1" ref={searchBoxRef}>
            <Search className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onFocus={() => setShowDropdown(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowDropdown(true);
                if (e.target.value) {
                  setSearchParams({ search: e.target.value }, { replace: true });
                } else {
                  setSearchParams({}, { replace: true });
                }
              }}
              placeholder="Search foods & varieties (e.g. Egg, Paneer, Salmon, Banana, Dal, Oats)..."
              className="fv-input pl-11 pr-24 py-3 text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setUsdaResults([]);
                  setSearchParams({}, { replace: true });
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-white px-2 py-1 rounded-lg bg-white/[0.05]"
              >
                Clear
              </button>
            )}

            {/* Autocomplete Dropdown */}
            {showDropdown && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-[#141519] border border-white/10 rounded-2xl shadow-2xl p-2 z-40 max-h-80 overflow-y-auto">
                {varietiesHint.length > 0 && (
                  <div className="px-3 py-1.5 flex flex-wrap items-center gap-1.5 border-b border-white/[0.06] mb-1">
                    <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">
                      Varieties:
                    </span>
                    {varietiesHint.map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => {
                          setQuery(v);
                          setShowDropdown(false);
                        }}
                        className="px-2 py-0.5 rounded-lg bg-[#D6FF80]/15 text-[#D6FF80] text-[11px] font-semibold hover:bg-[#D6FF80]/25"
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                )}

                {suggestions.map((item) => (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => {
                      setShowDropdown(false);
                      navigate(`/foods/${item._id}`);
                    }}
                    className="w-full flex items-center justify-between gap-3 p-2 rounded-xl hover:bg-white/[0.06] text-left transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <SmartImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-10 h-10 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">{item.name}</p>
                        <p className="text-[11px] text-zinc-400">
                          {item.category} • {item.servingSize}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-[#D6FF80]">{item.calories} kcal</p>
                      <p className="text-[10px] text-[#36E6B5]">{item.protein}g protein</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={diet}
              onChange={(e) => setDiet(e.target.value)}
              className="bg-[#0B0C0E] border border-white/[0.09] rounded-xl px-3.5 py-2.5 text-xs text-zinc-200 focus:outline-none"
            >
              <option value="all">All Diets</option>
              <option value="vegetarian">Vegetarian</option>
              <option value="eggetarian">Eggetarian</option>
              <option value="vegan">Vegan</option>
            </select>

            <button
              type="button"
              onClick={handleSearchUsda}
              disabled={usdaLoading}
              className="fv-btn-teal py-2.5 text-xs"
            >
              <Database className="w-4 h-4" />
              {usdaLoading ? 'Searching USDA...' : 'Search USDA FDC'}
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 mt-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                category === cat
                  ? 'bg-[#D6FF80] text-[#050505] border-[#D6FF80]'
                  : 'bg-[#0B0C0E] border-white/[0.08] text-zinc-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </Card>

      {/* USDA Live Results Drawer (if searched) */}
      {usdaResults.length > 0 && (
        <Card className="border-[#36E6B5]/35 bg-[#121316]">
          <CardHeader
            title="USDA FoodData Central Results"
            subtitle={
              usdaLive
                ? 'Live verified data from api.nal.usda.gov — click Import to inspect full vitamins & minerals'
                : usdaNote || 'Verified USDA/IFCT catalog matches'
            }
            action={
              <button
                type="button"
                onClick={() => setUsdaResults([])}
                className="text-xs text-zinc-400 hover:text-white"
              >
                Dismiss
              </button>
            }
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {usdaResults.map((u, idx) => (
              <div
                key={u._id || u.usdaFdcId || idx}
                className="p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.07] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <SmartImage
                    src={u.imageUrl}
                    alt={u.name}
                    className="w-12 h-12 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{u.name}</p>
                    <p className="text-[11px] text-zinc-400">
                      {u.servingSize} • {u.calories} kcal • P {u.protein}g
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    u._id ? navigate(`/foods/${u._id}`) : handleImportUsda(u)
                  }
                  className="px-3 py-1.5 rounded-xl bg-[#36E6B5]/15 text-[#36E6B5] hover:bg-[#36E6B5] hover:text-[#050505] text-xs font-semibold shrink-0 inline-flex items-center gap-1 transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  {u._id ? 'View' : 'Import'}
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Smart Food Recommendations Strip */}
      {recommended && (recommended.recommendations || []).length > 0 && (
        <Card>
          <CardHeader
            title="Smart Picks for Your Remaining Daily Targets"
            subtitle={`Remaining today: ${recommended.remainingCalories} kcal • ${recommended.remainingProtein}g protein • ${recommended.remainingCarbs}g carbs`}
            badge={<Sparkles className="w-4 h-4 text-[#36E6B5]" />}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {recommended.recommendations.slice(0, 4).map((food) => (
              <div
                key={food._id}
                onClick={() => navigate(`/foods/${food._id}`)}
                className="cursor-pointer p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.07] hover:border-[#36E6B5]/45 transition-all flex flex-col justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <SmartImage
                    src={food.imageUrl}
                    alt={food.name}
                    className="w-14 h-14 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{food.name}</p>
                    <p className="text-[11px] text-[#36E6B5] font-semibold mt-0.5">
                      Suggested: {food.suggestedQuantity}× → +{food.suggestedProtein}g protein
                    </p>
                    <p className="text-[10px] text-zinc-400 truncate mt-0.5">{food.reason}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-white/[0.05]">
                  <span className="text-[11px] text-[#D6FF80] font-semibold">
                    {food.suggestedCalories} kcal
                  </span>
                  <button
                    type="button"
                    onClick={(e) => handleQuickAddMeal(food, e, food.suggestedQuantity || 1)}
                    className="px-2.5 py-1 rounded-lg bg-[#D6FF80] text-[#050505] text-[11px] font-bold hover:bg-[#e5ffad]"
                  >
                    + Log {food.suggestedQuantity}×
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Main Food Grid */}
      {loading ? (
        <LoadingSpinner label="Loading comprehensive food database..." />
      ) : foods.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-sm font-semibold text-white">No matching foods found locally.</p>
          <p className="text-xs text-zinc-400 mt-1 mb-4">
            Try searching USDA FoodData Central or clearing filters.
          </p>
          <button type="button" onClick={handleSearchUsda} className="fv-btn-teal">
            <Database className="w-4 h-4" /> Search USDA FDC for &quot;{query}&quot;
          </button>
        </Card>
      ) : (
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-zinc-400">
              Showing <strong className="text-white">{foods.length}</strong> verified food items
              {query ? ` for "${query}"` : ''}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {foods.map((food) => {
              const isLogged = loggedMap[food._id];
              const scaledCals = Math.round((food.calories || 0) * servingMultiplier);
              const scaledP = Number(((food.protein || 0) * servingMultiplier).toFixed(1));
              const scaledC = Number(((food.carbs || 0) * servingMultiplier).toFixed(1));
              const scaledF = Number(((food.fats || 0) * servingMultiplier).toFixed(1));
              const scaledFib = Number(((food.fiber || 0) * servingMultiplier).toFixed(1));
              const scaledGrams = Math.round((food.servingGrams || 100) * servingMultiplier);
              return (
                <Card
                  key={food._id}
                  hover
                  tilt
                  className="p-0 overflow-hidden flex flex-col justify-between cursor-pointer group"
                >
                  <div onClick={() => navigate(`/foods/${food._id}`)}>
                    <div className="relative h-44 bg-[#0B0C0E] overflow-hidden">
                      <SmartImage
                        src={food.imageUrl}
                        alt={food.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#121316] via-[#121316]/25 to-transparent" />
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                        <StatBadge label={food.category} variant="teal" />
                        {food.isIndianFood && <StatBadge label="Indian" variant="lime" />}
                        {food.varietyGroup && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setQuery(food.varietyGroup);
                            }}
                            className="px-2 py-0.5 rounded-full bg-black/70 border border-white/15 text-[10px] font-semibold text-zinc-200 hover:border-[#D6FF80]"
                            title={`Filter all ${food.varietyGroup} varieties`}
                          >
                            {food.varietyGroup} variety
                          </button>
                        )}
                      </div>
                      {food.isVegan ? (
                        <span
                          title="Vegan"
                          className="absolute top-3 right-3 p-1.5 rounded-full bg-black/60 text-[#36E6B5]"
                        >
                          <Leaf className="w-3.5 h-3.5" />
                        </span>
                      ) : null}
                      <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                        <span className="text-[11px] font-medium text-zinc-300 bg-black/55 px-2 py-0.5 rounded-lg backdrop-blur-sm">
                          {servingMultiplier === 1 ? food.servingSize : `${servingMultiplier}× (${scaledGrams}g)`}
                        </span>
                        <span className="text-xs font-extrabold text-[#D6FF80] bg-black/65 px-2.5 py-0.5 rounded-lg flex items-center gap-1">
                          <Flame className="w-3 h-3" /> {scaledCals} kcal
                        </span>
                      </div>
                    </div>

                    <div className="p-4">
                      <h3 className="text-sm font-bold text-white line-clamp-1 group-hover:text-[#D6FF80] transition-colors">
                        {food.name}
                      </h3>
                      <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
                        {food.dataSource || 'USDA FoodData Central'}
                      </p>

                      <div className="grid grid-cols-4 gap-1.5 mt-3 pt-3 border-t border-white/[0.06] text-center">
                        <div>
                          <p className="text-[10px] text-zinc-500">Protein</p>
                          <p className="text-xs font-bold text-[#36E6B5]">{scaledP}g</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-zinc-500">Carbs</p>
                          <p className="text-xs font-bold text-white">{scaledC}g</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-zinc-500">Fats</p>
                          <p className="text-xs font-bold text-amber-300">{scaledF}g</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-zinc-500">Fiber</p>
                          <p className="text-xs font-bold text-zinc-300">{scaledFib}g</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/foods/${food._id}`)}
                      className="fv-btn-ghost flex-1 py-2 text-xs"
                    >
                      Vitamins &amp; Details <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleQuickAddMeal(food, e, servingMultiplier)}
                      className={`p-2 rounded-xl transition-all ${
                        isLogged
                          ? 'bg-[#36E6B5] text-[#050505]'
                          : 'bg-[#D6FF80] text-[#050505] hover:bg-[#e5ffad]'
                      }`}
                      title={`Add ${servingMultiplier}× to ${selectedMealSlot}`}
                    >
                      {isLogged ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
