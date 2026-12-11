import { useState, useEffect, useCallback } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Users,
  Utensils,
  Dumbbell,
  ClipboardList,
  Plus,
  Trash2,
  Shield,
  Pencil,
  Search,
} from 'lucide-react';
import api from '../api/axios';
import { Card, CardHeader } from '../components/common/Card';
import StatBadge from '../components/common/StatBadge';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorAlert from '../components/common/ErrorAlert';

export default function AdminPage() {
  const [tab, setTab] = useState('overview');
  const [adminSearch, setAdminSearch] = useState('');
  const [statsData, setStatsData] = useState(null);
  const [users, setUsers] = useState([]);
  const [foods, setFoods] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Food Modal
  const [foodModal, setFoodModal] = useState(false);
  const [editingFood, setEditingFood] = useState(null);
  const [foodForm, setFoodForm] = useState({
    name: '',
    category: 'Grain',
    varietyGroup: '',
    servingSize: '1 bowl (150g)',
    servingGrams: 150,
    calories: 180,
    protein: 6,
    carbs: 30,
    fats: 3,
    fiber: 2,
    isVegetarian: true,
    isVegan: false,
  });

  // Exercise Modal
  const [exModal, setExModal] = useState(false);
  const [editingEx, setEditingEx] = useState(null);
  const [exForm, setExForm] = useState({
    name: '',
    category: 'Chest',
    difficulty: 'beginner',
    equipment: 'Dumbbells',
    muscleGroup: '',
    defaultSets: 3,
    defaultReps: '10-12',
    restSeconds: 60,
    imageUrl: '',
    instructionsText: '',
  });

  // Workout Plan Modal
  const [planModal, setPlanModal] = useState(false);
  const [planForm, setPlanForm] = useState({
    title: '',
    description: '',
    level: 'beginner',
    goal: 'Muscle Building',
    durationMinutes: 45,
    estimatedCalories: 350,
    daysPerWeek: 4,
    selectedExercises: [],
  });

  const loadAdminData = useCallback(async () => {
    try {
      setError('');
      const [statsRes, usersRes, foodsRes, exRes, plansRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/foods'),
        api.get('/workouts/exercises'),
        api.get('/workouts/plans'),
      ]);
      setStatsData(statsRes.data);
      setUsers(usersRes.data.users || []);
      setFoods(foodsRes.data.foods || []);
      setExercises(exRes.data.exercises || []);
      setPlans(plansRes.data.plans || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin console.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  // Users
  const handleToggleRole = async (u) => {
    try {
      const nextRole = u.role === 'admin' ? 'user' : 'admin';
      await api.put(`/admin/users/${u._id}/role`, { role: nextRole });
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update role.');
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      await api.delete(`/admin/users/${id}`);
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete user.');
    }
  };

  // Foods
  const openFoodModal = (food = null) => {
    setEditingFood(food);
    if (food) {
      setFoodForm({
        name: food.name,
        category: food.category,
        varietyGroup: food.varietyGroup || '',
        servingSize: food.servingSize,
        servingGrams: food.servingGrams || 100,
        calories: food.calories,
        protein: food.protein,
        carbs: food.carbs,
        fats: food.fats,
        fiber: food.fiber || 0,
        isVegetarian: food.isVegetarian,
        isVegan: food.isVegan,
      });
    } else {
      setFoodForm({
        name: '',
        category: 'Grain',
        varietyGroup: '',
        servingSize: '1 bowl (150g)',
        servingGrams: 150,
        calories: 180,
        protein: 6,
        carbs: 30,
        fats: 3,
        fiber: 2,
        isVegetarian: true,
        isVegan: false,
      });
    }
    setFoodModal(true);
  };

  const handleSaveFood = async (e) => {
    e.preventDefault();
    try {
      if (editingFood) {
        await api.put(`/admin/foods/${editingFood._id}`, foodForm);
      } else {
        await api.post('/admin/foods', foodForm);
      }
      setFoodModal(false);
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save food item.');
    }
  };

  const handleDeleteFood = async (id) => {
    try {
      await api.delete(`/admin/foods/${id}`);
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete food.');
    }
  };

  // Exercises
  const openExModal = (ex = null) => {
    setEditingEx(ex);
    if (ex) {
      setExForm({
        name: ex.name,
        category: ex.category,
        difficulty: ex.difficulty,
        equipment: ex.equipment,
        muscleGroup: ex.muscleGroup,
        defaultSets: ex.defaultSets,
        defaultReps: ex.defaultReps,
        restSeconds: ex.restSeconds || 60,
        imageUrl: ex.imageUrl || '',
        instructionsText: (ex.instructions || []).join('\n'),
      });
    } else {
      setExForm({
        name: '',
        category: 'Chest',
        difficulty: 'beginner',
        equipment: 'Dumbbells',
        muscleGroup: '',
        defaultSets: 3,
        defaultReps: '10-12',
        restSeconds: 60,
        imageUrl: '',
        instructionsText: '',
      });
    }
    setExModal(true);
  };

  const handleSaveExercise = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...exForm,
        instructions: exForm.instructionsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (editingEx) {
        await api.put(`/admin/exercises/${editingEx._id}`, payload);
      } else {
        await api.post('/admin/exercises', payload);
      }
      setExModal(false);
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save exercise.');
    }
  };

  const handleDeleteExercise = async (id) => {
    try {
      await api.delete(`/admin/exercises/${id}`);
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete exercise.');
    }
  };

  // Workout Plans
  const handleSavePlan = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title: planForm.title,
        description: planForm.description,
        level: planForm.level,
        goal: planForm.goal,
        durationMinutes: Number(planForm.durationMinutes),
        estimatedCalories: Number(planForm.estimatedCalories),
        daysPerWeek: Number(planForm.daysPerWeek),
        exercises: planForm.selectedExercises.map((id) => ({
          exercise: id,
          sets: 3,
          reps: '10-12',
          restSeconds: 60,
        })),
      };
      await api.post('/admin/plans', payload);
      setPlanModal(false);
      setPlanForm({
        title: '',
        description: '',
        level: 'beginner',
        goal: 'Muscle Building',
        durationMinutes: 45,
        estimatedCalories: 350,
        daysPerWeek: 4,
        selectedExercises: [],
      });
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create workout plan.');
    }
  };

  const handleDeletePlan = async (id) => {
    try {
      await api.delete(`/admin/plans/${id}`);
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete workout plan.');
    }
  };

  if (loading) return <LoadingSpinner label="Loading Admin Control Center..." />;

  const stats = statsData?.stats || {};
  const q = adminSearch.trim().toLowerCase();
  const filteredUsers = !q
    ? users
    : users.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  const filteredFoods = !q
    ? foods
    : foods.filter((f) => f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q));
  const filteredExercises = !q
    ? exercises
    : exercises.filter(
        (ex) =>
          ex.name.toLowerCase().includes(q) ||
          ex.category.toLowerCase().includes(q) ||
          (ex.muscleGroup || '').toLowerCase().includes(q)
      );

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Admin Control Panel</h2>
          <p className="text-xs text-zinc-400 mt-1">
            Manage platform users, Indian food database, exercises &amp; workout plans
          </p>
        </div>

        <div className="flex flex-wrap bg-[#121316] border border-white/[0.08] rounded-2xl p-1 text-xs">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'users', label: `Users (${users.length})` },
            { id: 'foods', label: `Foods (${foods.length})` },
            { id: 'exercises', label: `Exercises (${exercises.length})` },
            { id: 'plans', label: `Plans (${plans.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 rounded-xl font-semibold transition-all ${
                tab === t.id
                  ? 'bg-[#36E6B5] text-[#050505]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {tab !== 'overview' && (
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={adminSearch}
            onChange={(e) => setAdminSearch(e.target.value)}
            placeholder={`Filter ${tab}...`}
            className="fv-input pl-10 py-2 text-xs"
          />
        </div>
      )}

      {/* Overview Tab */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
            {[
              { label: 'Total Users', value: stats.totalUsers, icon: Users, color: '#D6FF80' },
              { label: 'Food Items', value: stats.totalFoods, icon: Utensils, color: '#36E6B5' },
              { label: 'Exercises', value: stats.totalExercises, icon: Dumbbell, color: '#D6FF80' },
              {
                label: 'Workout Plans',
                value: stats.totalPlans,
                icon: ClipboardList,
                color: '#36E6B5',
              },
              {
                label: 'Workouts Logged',
                value: stats.totalWorkoutsLogged,
                icon: Dumbbell,
                color: '#FBBF24',
              },
              {
                label: 'Meals Logged',
                value: stats.totalMealsLogged,
                icon: Utensils,
                color: '#60A5FA',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.label} className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-400">{item.label}</span>
                    <Icon className="w-4 h-4" style={{ color: item.color }} />
                  </div>
                  <p className="text-2xl font-extrabold text-white mt-2">{item.value ?? 0}</p>
                </Card>
              );
            })}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <Card className="xl:col-span-7">
              <CardHeader
                title="User Goal Distribution"
                subtitle="Registered athletes grouped by primary goal"
              />
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={statsData?.goalDistribution || []}
                    margin={{ top: 10, right: 10, left: -24, bottom: 0 }}
                  >
                    <CartesianGrid
                      stroke="rgba(255,255,255,0.05)"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="goal"
                      tick={{ fill: '#9CA3AF', fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#9CA3AF', fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#141519',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '14px',
                        fontSize: '12px',
                        color: '#fff',
                      }}
                    />
                    <Bar dataKey="count" fill="#D6FF80" radius={[8, 8, 2, 2]} barSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="xl:col-span-5">
              <CardHeader title="Recent Registrations" subtitle="Newest FitVerse accounts" />
              <div className="space-y-2.5">
                {(statsData?.recentUsers || []).map((u) => (
                  <div
                    key={u._id}
                    className="p-3 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] flex items-center justify-between"
                  >
                    <div>
                      <p className="text-xs font-bold text-white">{u.name}</p>
                      <p className="text-[11px] text-zinc-400">{u.email}</p>
                    </div>
                    <StatBadge
                      label={u.role}
                      variant={u.role === 'admin' ? 'teal' : 'muted'}
                    />
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <Card>
          <CardHeader title="User Management" subtitle="Manage member roles and accounts" />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] text-zinc-400">
                  <th className="pb-3 font-semibold">Name</th>
                  <th className="pb-3 font-semibold">Email</th>
                  <th className="pb-3 font-semibold">Goal</th>
                  <th className="pb-3 font-semibold">BMI / Target</th>
                  <th className="pb-3 font-semibold">Role</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {filteredUsers.map((u) => (
                  <tr key={u._id}>
                    <td className="py-3 font-semibold text-white">{u.name}</td>
                    <td className="py-3 text-zinc-400">{u.email}</td>
                    <td className="py-3 text-zinc-300">{u.fitnessGoal}</td>
                    <td className="py-3 text-zinc-300">
                      BMI {u.bmi} • {u.dailyCalorieTarget} kcal
                    </td>
                    <td className="py-3">
                      <StatBadge
                        label={u.role}
                        variant={u.role === 'admin' ? 'teal' : 'muted'}
                      />
                    </td>
                    <td className="py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => handleToggleRole(u)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-[#36E6B5] hover:text-[#050505] transition-all"
                      >
                        <Shield className="w-3 h-3" /> Toggle Role
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(u._id)}
                        className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Foods Tab */}
      {tab === 'foods' && (
        <Card>
          <CardHeader
            title="Food Database Management"
            subtitle="Add, edit, or remove Indian foods and nutritional values"
            action={
              <button type="button" onClick={() => openFoodModal()} className="fv-btn-primary">
                <Plus className="w-4 h-4" /> Add Food
              </button>
            }
          />
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {filteredFoods.map((f) => (
              <div
                key={f._id}
                className="p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">{f.name}</p>
                  <p className="text-[11px] text-zinc-400">
                    {f.servingSize} • {f.calories} kcal • P {f.protein}g / C {f.carbs}g / F{' '}
                    {f.fats}g
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openFoodModal(f)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.07]"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteFood(f._id)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Exercises Tab */}
      {tab === 'exercises' && (
        <Card>
          <CardHeader
            title="Exercise Library Management"
            subtitle="Manage exercises across Chest, Back, Shoulders, Arms, Legs & Cardio"
            action={
              <button type="button" onClick={() => openExModal()} className="fv-btn-primary">
                <Plus className="w-4 h-4" /> Add Exercise
              </button>
            }
          />
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {filteredExercises.map((ex) => (
              <div
                key={ex._id}
                className="p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">{ex.name}</p>
                  <p className="text-[11px] text-zinc-400">
                    {ex.category} • {ex.difficulty} • {ex.defaultSets}×{ex.defaultReps}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openExModal(ex)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.07]"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteExercise(ex._id)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Workout Plans Tab */}
      {tab === 'plans' && (
        <Card>
          <CardHeader
            title="Workout Plan Management"
            subtitle="Create structured beginner, intermediate & advanced programs"
            action={
              <button type="button" onClick={() => setPlanModal(true)} className="fv-btn-primary">
                <Plus className="w-4 h-4" /> Create Plan
              </button>
            }
          />
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {plans.map((p) => (
              <div
                key={p._id}
                className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <StatBadge label={p.level} variant="lime" />
                    <button
                      type="button"
                      onClick={() => handleDeletePlan(p._id)}
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <h4 className="text-sm font-bold text-white">{p.title}</h4>
                  <p className="text-xs text-zinc-400 mt-1">{p.description}</p>
                </div>
                <p className="text-[11px] text-[#36E6B5] mt-3 font-semibold">
                  {p.exercises?.length || 0} exercises • {p.durationMinutes} min •{' '}
                  {p.estimatedCalories} kcal
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Food Modal */}
      <Modal
        isOpen={foodModal}
        onClose={() => setFoodModal(false)}
        title={editingFood ? 'Edit Food Item' : 'Add Food Item'}
      >
        <form onSubmit={handleSaveFood} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Food Name</label>
              <input
                type="text"
                required
                value={foodForm.name}
                onChange={(e) => setFoodForm((f) => ({ ...f, name: e.target.value }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Category</label>
              <select
                value={foodForm.category}
                onChange={(e) => setFoodForm((f) => ({ ...f, category: e.target.value }))}
                className="fv-input"
              >
                {[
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
                ].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Serving Size</label>
              <input
                type="text"
                required
                value={foodForm.servingSize}
                onChange={(e) => setFoodForm((f) => ({ ...f, servingSize: e.target.value }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Calories</label>
              <input
                type="number"
                required
                value={foodForm.calories}
                onChange={(e) => setFoodForm((f) => ({ ...f, calories: Number(e.target.value) }))}
                className="fv-input"
              />
            </div>
          </div>
          <div className="grid grid-cols-4 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Protein (g)</label>
              <input
                type="number"
                step="0.1"
                required
                value={foodForm.protein}
                onChange={(e) => setFoodForm((f) => ({ ...f, protein: Number(e.target.value) }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Carbs (g)</label>
              <input
                type="number"
                step="0.1"
                required
                value={foodForm.carbs}
                onChange={(e) => setFoodForm((f) => ({ ...f, carbs: Number(e.target.value) }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Fats (g)</label>
              <input
                type="number"
                step="0.1"
                required
                value={foodForm.fats}
                onChange={(e) => setFoodForm((f) => ({ ...f, fats: Number(e.target.value) }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Fiber (g)</label>
              <input
                type="number"
                step="0.1"
                value={foodForm.fiber}
                onChange={(e) => setFoodForm((f) => ({ ...f, fiber: Number(e.target.value) }))}
                className="fv-input"
              />
            </div>
          </div>
          <div className="flex gap-4 text-xs text-zinc-300">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={foodForm.isVegetarian}
                onChange={(e) => setFoodForm((f) => ({ ...f, isVegetarian: e.target.checked }))}
                className="accent-[#D6FF80]"
              />
              Vegetarian
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={foodForm.isVegan}
                onChange={(e) => setFoodForm((f) => ({ ...f, isVegan: e.target.checked }))}
                className="accent-[#36E6B5]"
              />
              Vegan
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setFoodModal(false)} className="fv-btn-ghost">
              Cancel
            </button>
            <button type="submit" className="fv-btn-primary">
              Save Food
            </button>
          </div>
        </form>
      </Modal>

      {/* Exercise Modal */}
      <Modal
        isOpen={exModal}
        onClose={() => setExModal(false)}
        title={editingEx ? 'Edit Exercise' : 'Add Exercise'}
      >
        <form onSubmit={handleSaveExercise} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Name</label>
              <input
                type="text"
                required
                value={exForm.name}
                onChange={(e) => setExForm((f) => ({ ...f, name: e.target.value }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Category</label>
              <select
                value={exForm.category}
                onChange={(e) => setExForm((f) => ({ ...f, category: e.target.value }))}
                className="fv-input"
              >
                {['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Abs', 'Cardio'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Difficulty</label>
              <select
                value={exForm.difficulty}
                onChange={(e) => setExForm((f) => ({ ...f, difficulty: e.target.value }))}
                className="fv-input"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Equipment</label>
              <input
                type="text"
                value={exForm.equipment}
                onChange={(e) => setExForm((f) => ({ ...f, equipment: e.target.value }))}
                className="fv-input"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Muscle Group</label>
              <input
                type="text"
                value={exForm.muscleGroup}
                onChange={(e) => setExForm((f) => ({ ...f, muscleGroup: e.target.value }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Sets</label>
              <input
                type="number"
                value={exForm.defaultSets}
                onChange={(e) => setExForm((f) => ({ ...f, defaultSets: Number(e.target.value) }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Reps</label>
              <input
                type="text"
                value={exForm.defaultReps}
                onChange={(e) => setExForm((f) => ({ ...f, defaultReps: e.target.value }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Rest (sec)</label>
              <input
                type="number"
                value={exForm.restSeconds}
                onChange={(e) => setExForm((f) => ({ ...f, restSeconds: Number(e.target.value) }))}
                className="fv-input"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Instructions (one step per line)</label>
            <textarea
              rows={3}
              value={exForm.instructionsText}
              onChange={(e) => setExForm((f) => ({ ...f, instructionsText: e.target.value }))}
              className="fv-input"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setExModal(false)} className="fv-btn-ghost">
              Cancel
            </button>
            <button type="submit" className="fv-btn-primary">
              Save Exercise
            </button>
          </div>
        </form>
      </Modal>

      {/* Workout Plan Modal */}
      <Modal
        isOpen={planModal}
        onClose={() => setPlanModal(false)}
        title="Create Workout Plan"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSavePlan} className="space-y-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Plan Title</label>
            <input
              type="text"
              required
              value={planForm.title}
              onChange={(e) => setPlanForm((f) => ({ ...f, title: e.target.value }))}
              className="fv-input"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Description</label>
            <input
              type="text"
              value={planForm.description}
              onChange={(e) => setPlanForm((f) => ({ ...f, description: e.target.value }))}
              className="fv-input"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Level</label>
              <select
                value={planForm.level}
                onChange={(e) => setPlanForm((f) => ({ ...f, level: e.target.value }))}
                className="fv-input"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Goal</label>
              <select
                value={planForm.goal}
                onChange={(e) => setPlanForm((f) => ({ ...f, goal: e.target.value }))}
                className="fv-input"
              >
                {[
                  'Lean Body / Body Recomposition',
                  'Muscle Building',
                  'Fat Loss',
                  'Weight Gain',
                  'General Fitness',
                ].map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Minutes</label>
              <input
                type="number"
                value={planForm.durationMinutes}
                onChange={(e) => setPlanForm((f) => ({ ...f, durationMinutes: e.target.value }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Est. kcal</label>
              <input
                type="number"
                value={planForm.estimatedCalories}
                onChange={(e) =>
                  setPlanForm((f) => ({ ...f, estimatedCalories: e.target.value }))
                }
                className="fv-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">Select Exercises</label>
            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 rounded-2xl bg-[#0B0C0E] border border-white/[0.06]">
              {exercises.map((ex) => {
                const checked = planForm.selectedExercises.includes(ex._id);
                return (
                  <label
                    key={ex._id}
                    className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        setPlanForm((f) => ({
                          ...f,
                          selectedExercises: e.target.checked
                            ? [...f.selectedExercises, ex._id]
                            : f.selectedExercises.filter((id) => id !== ex._id),
                        }));
                      }}
                      className="accent-[#D6FF80]"
                    />
                    <span className="truncate">{ex.name}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setPlanModal(false)} className="fv-btn-ghost">
              Cancel
            </button>
            <button type="submit" className="fv-btn-primary">
              Create Plan
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
