import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Calculator,
  Save,
  CheckCircle2,
  Scale,
  Flame,
  Dumbbell,
  Utensils,
  Activity,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader } from '../components/common/Card';
import ErrorAlert from '../components/common/ErrorAlert';
import Body3DModel from '../components/three/Body3DModel';

const FITNESS_GOALS = [
  { id: 'Lean Body / Body Recomposition', desc: 'Simultaneous fat loss & lean muscle tone' },
  { id: 'Muscle Building', desc: 'Lean calorie surplus & hypertrophy focus' },
  { id: 'Fat Loss', desc: 'Targeted deficit while preserving muscle' },
  { id: 'Weight Gain', desc: 'Structured surplus for mass & strength' },
  { id: 'General Fitness', desc: 'Balanced maintenance, energy & longevity' },
];

const ACTIVITY_LEVELS = [
  { value: 'sedentary', label: 'Sedentary (Desk job, minimal exercise)' },
  { value: 'light', label: 'Lightly Active (1-3 workouts/week)' },
  { value: 'moderate', label: 'Moderately Active (3-5 workouts/week)' },
  { value: 'active', label: 'Very Active (6-7 intense sessions/week)' },
  { value: 'very_active', label: 'Athlete / Heavy Physical Training' },
];

const EQUIPMENT_OPTIONS = [
  'Full Gym',
  'Dumbbells & Bench',
  'Bodyweight / Home',
  'Resistance Bands',
];

const DIET_PREFS = ['Balanced', 'Vegetarian', 'Non-Vegetarian', 'Eggetarian', 'Vegan'];

export default function BodyAnalysisPage() {
  const { user, updateUserLocal } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    age: user?.age || 26,
    gender: user?.gender || 'male',
    height: user?.height || 175,
    currentWeight: user?.currentWeight || 74,
    targetWeight: user?.targetWeight || 70,
    activityLevel: user?.activityLevel || 'moderate',
    fitnessExperience: user?.fitnessExperience || 'intermediate',
    fitnessGoal: user?.fitnessGoal || 'Lean Body / Body Recomposition',
    dietaryPreference: user?.dietaryPreference || 'Balanced',
    workoutDaysPerWeek: user?.workoutDaysPerWeek || 4,
    workoutSessionMinutes: user?.workoutSessionMinutes || 50,
    availableEquipment: user?.availableEquipment || 'Full Gym',
  });

  const [metrics, setMetrics] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.post('/users/calculate', form);
        setMetrics(data.metrics);
      } catch {
        // ignore transient preview error
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [form]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSavedMsg('');
    try {
      const { data } = await api.put('/users/profile', form);
      updateUserLocal(data.user);
      setMetrics(data.metrics);
      setSavedMsg('Personalized body analysis saved & targets updated in MongoDB!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save body analysis.');
    } finally {
      setSaving(false);
    }
  };

  const bmiValue = metrics?.bmi ?? user?.bmi ?? 23.5;
  const bmiMarkerPct = Math.max(4, Math.min(96, ((bmiValue - 14) / (38 - 14)) * 100));

  const macroSplitData = metrics
    ? [
        { name: 'Protein', value: metrics.proteinTarget * 4, grams: metrics.proteinTarget, color: '#36E6B5' },
        { name: 'Carbs', value: metrics.carbsTarget * 4, grams: metrics.carbsTarget, color: '#D6FF80' },
        { name: 'Fats', value: metrics.fatTarget * 9, grams: metrics.fatTarget, color: '#FBBF24' },
      ]
    : [];

  const energyComparisonData = metrics
    ? [
        { name: 'BMR', kcal: metrics.bmr, fill: '#60A5FA' },
        { name: 'TDEE', kcal: metrics.tdee, fill: '#36E6B5' },
        { name: 'Target', kcal: metrics.dailyCalorieTarget, fill: '#D6FF80' },
      ]
    : [];

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">
            Personalized <span className="text-[#D6FF80]">Body Analysis</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Mifflin-St Jeor BMR, TDEE, BMI spectrum, and goal-specific macro &amp; training profile
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/diet-planner')}
            className="fv-btn-ghost text-xs"
          >
            <Utensils className="w-4 h-4 text-[#36E6B5]" /> Open Diet Planner
          </button>
          <button
            type="button"
            onClick={() => navigate('/workouts')}
            className="fv-btn-teal text-xs"
          >
            <Dumbbell className="w-4 h-4" /> Open Workout Planner
          </button>
        </div>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-2xl bg-[#36E6B5]/15 border border-[#36E6B5]/35 px-4 py-3 text-sm text-[#36E6B5]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Biometrics & Availability Form */}
        <form onSubmit={handleSave} className="xl:col-span-6 space-y-6">
          <Card>
            <CardHeader
              title="Body Measurements & Lifestyle"
              subtitle="Enter accurate measurements for scientific calculations"
              badge={<Scale className="w-4 h-4 text-[#D6FF80]" />}
            />

            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Age (yrs)</label>
                  <input
                    type="number"
                    min={13}
                    max={110}
                    required
                    value={form.age}
                    onChange={(e) => setForm((f) => ({ ...f, age: Number(e.target.value) }))}
                    className="fv-input"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Gender</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))}
                    className="fv-input"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Height (cm)</label>
                  <input
                    type="number"
                    min={100}
                    max={250}
                    required
                    value={form.height}
                    onChange={(e) => setForm((f) => ({ ...f, height: Number(e.target.value) }))}
                    className="fv-input"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    min={25}
                    max={300}
                    required
                    value={form.currentWeight}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, currentWeight: Number(e.target.value) }))
                    }
                    className="fv-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Target Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    min={25}
                    max={300}
                    required
                    value={form.targetWeight}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, targetWeight: Number(e.target.value) }))
                    }
                    className="fv-input"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Activity Level</label>
                  <select
                    value={form.activityLevel}
                    onChange={(e) => setForm((f) => ({ ...f, activityLevel: e.target.value }))}
                    className="fv-input"
                  >
                    {ACTIVITY_LEVELS.map((a) => (
                      <option key={a.value} value={a.value}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Fitness Goal Cards */}
              <div>
                <label className="block text-xs text-zinc-400 mb-2">Fitness Goal</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {FITNESS_GOALS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, fitnessGoal: g.id }))}
                      className={`p-3 rounded-2xl border text-left transition-all ${
                        form.fitnessGoal === g.id
                          ? 'bg-[#D6FF80]/15 border-[#D6FF80] text-white'
                          : 'bg-[#0B0C0E] border-white/[0.08] text-zinc-300 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#D6FF80]">{g.id}</span>
                        {form.fitnessGoal === g.id && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#D6FF80] shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-1">{g.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Experience & Dietary Preference */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">Fitness Experience</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['beginner', 'intermediate', 'advanced'].map((exp) => (
                      <button
                        key={exp}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, fitnessExperience: exp }))}
                        className={`py-2.5 rounded-xl text-xs font-semibold capitalize border transition-all ${
                          form.fitnessExperience === exp
                            ? 'bg-[#36E6B5]/15 border-[#36E6B5] text-[#36E6B5]'
                            : 'bg-[#0B0C0E] border-white/[0.08] text-zinc-400'
                        }`}
                      >
                        {exp}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">Dietary Preference</label>
                  <select
                    value={form.dietaryPreference}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, dietaryPreference: e.target.value }))
                    }
                    className="fv-input"
                  >
                    {DIET_PREFS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Workout Availability */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-white/[0.06]">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Workout Days / Week
                  </label>
                  <select
                    value={form.workoutDaysPerWeek}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, workoutDaysPerWeek: Number(e.target.value) }))
                    }
                    className="fv-input"
                  >
                    {[2, 3, 4, 5, 6, 7].map((d) => (
                      <option key={d} value={d}>
                        {d} days / week
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Session Length</label>
                  <select
                    value={form.workoutSessionMinutes}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, workoutSessionMinutes: Number(e.target.value) }))
                    }
                    className="fv-input"
                  >
                    {[30, 45, 50, 60, 75, 90].map((m) => (
                      <option key={m} value={m}>
                        {m} min
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Equipment</label>
                  <select
                    value={form.availableEquipment}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, availableEquipment: e.target.value }))
                    }
                    className="fv-input"
                  >
                    {EQUIPMENT_OPTIONS.map((eq) => (
                      <option key={eq} value={eq}>
                        {eq}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button type="submit" disabled={saving} className="fv-btn-primary w-full py-3 mt-2">
                <Save className="w-4 h-4" />
                {saving ? 'Saving Analysis...' : 'Save Body Analysis & Update Targets'}
              </button>
            </div>
          </Card>
        </form>

        {/* Right: 3D Biometric Model + Live Calculated Breakdown & Visual Charts */}
        <div className="xl:col-span-6 space-y-6">
          <Body3DModel
            bmi={bmiValue}
            bmr={metrics?.bmr ?? user?.bmr ?? 1700}
            dailyCalorieTarget={metrics?.dailyCalorieTarget ?? user?.dailyCalorieTarget ?? 2200}
            fitnessGoal={form.fitnessGoal}
          />
          <Card>
            <CardHeader
              title="Body Composition & Energy Report"
              subtitle="Real-time Mifflin-St Jeor & BMI engine"
              badge={<Calculator className="w-4 h-4 text-[#36E6B5]" />}
            />

            {/* BMI Spectrum Bar */}
            <div className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] mb-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-xs text-zinc-400">Body Mass Index (BMI)</p>
                  <p className="text-xs font-semibold text-[#36E6B5]">
                    {metrics?.bmiCategory || 'Normal'} • Healthy range:{' '}
                    {metrics?.healthyWeightRange?.minKg ?? '--'}–
                    {metrics?.healthyWeightRange?.maxKg ?? '--'} kg
                  </p>
                </div>
                <span className="text-3xl font-extrabold text-white">{bmiValue}</span>
              </div>
              <div className="relative h-3 rounded-full bg-gradient-to-r from-sky-400 via-[#36E6B5] via-55% to-rose-400 mt-3">
                <div
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-white border-2 border-[#050505] shadow-lg"
                  style={{ left: `${bmiMarkerPct}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-zinc-500 mt-1.5">
                <span>Underweight (&lt;18.5)</span>
                <span>Normal (18.5-24.9)</span>
                <span>Overweight (25-29.9)</span>
                <span>Obese (30+)</span>
              </div>
            </div>

            {/* Energy Metrics Grid */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.06]">
                <p className="text-[11px] text-zinc-400">BMR (Resting)</p>
                <p className="text-xl font-extrabold text-sky-400 mt-1">
                  {metrics?.bmr ?? '--'} <span className="text-[11px] text-zinc-400">kcal</span>
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.06]">
                <p className="text-[11px] text-zinc-400">TDEE (Maintenance)</p>
                <p className="text-xl font-extrabold text-[#36E6B5] mt-1">
                  {metrics?.tdee ?? '--'} <span className="text-[11px] text-zinc-400">kcal</span>
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#D6FF80]/15 to-transparent border border-[#D6FF80]/35">
                <p className="text-[11px] text-zinc-300">Daily Target</p>
                <p className="text-xl font-extrabold text-[#D6FF80] mt-1">
                  {metrics?.dailyCalorieTarget ?? '--'}{' '}
                  <span className="text-[11px] text-white">kcal</span>
                </p>
              </div>
            </div>

            {/* Daily Macro Targets */}
            <div className="grid grid-cols-4 gap-2.5 mb-5">
              <div className="p-3 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] text-center">
                <p className="text-[11px] text-zinc-400">Protein</p>
                <p className="text-lg font-extrabold text-[#36E6B5] mt-0.5">
                  {metrics?.proteinTarget ?? '--'}g
                </p>
                <p className="text-[10px] text-zinc-500">
                  {metrics?.macroPercentages?.proteinPct ?? '--'}%
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] text-center">
                <p className="text-[11px] text-zinc-400">Carbs</p>
                <p className="text-lg font-extrabold text-[#D6FF80] mt-0.5">
                  {metrics?.carbsTarget ?? '--'}g
                </p>
                <p className="text-[10px] text-zinc-500">
                  {metrics?.macroPercentages?.carbsPct ?? '--'}%
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] text-center">
                <p className="text-[11px] text-zinc-400">Fats</p>
                <p className="text-lg font-extrabold text-amber-300 mt-0.5">
                  {metrics?.fatTarget ?? '--'}g
                </p>
                <p className="text-[10px] text-zinc-500">
                  {metrics?.macroPercentages?.fatsPct ?? '--'}%
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] text-center">
                <p className="text-[11px] text-zinc-400">Fiber</p>
                <p className="text-lg font-extrabold text-white mt-0.5">
                  {metrics?.fiberTarget ?? '--'}g
                </p>
                <p className="text-[10px] text-zinc-500">Daily min</p>
              </div>
            </div>

            {/* Projection Banner */}
            <div className="p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs mb-5">
              <span className="flex items-center gap-2 text-zinc-300">
                <Activity className="w-4 h-4 text-[#D6FF80]" />
                Projected pace:{' '}
                <strong className="text-white">
                  {metrics?.weeklyWeightChangeKg > 0 ? '+' : ''}
                  {metrics?.weeklyWeightChangeKg ?? 0} kg/week
                </strong>
              </span>
              {metrics?.estimatedWeeksToGoal && (
                <span className="text-[#36E6B5] font-semibold">
                  ~{metrics.estimatedWeeksToGoal} weeks to reach {form.targetWeight} kg
                </span>
              )}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-white/[0.06]">
              <div>
                <p className="text-xs font-semibold text-zinc-300 mb-2">Macro Energy Split</p>
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={macroSplitData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={42}
                        outerRadius={68}
                        paddingAngle={4}
                      >
                        {macroSplitData.map((m) => (
                          <Cell key={m.name} fill={m.color} />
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
              </div>

              <div>
                <p className="text-xs font-semibold text-zinc-300 mb-2 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-[#D6FF80]" /> Calorie Requirement Breakdown
                </p>
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={energyComparisonData}>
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
                      <Bar dataKey="kcal" radius={[8, 8, 0, 0]}>
                        {energyComparisonData.map((entry) => (
                          <Cell key={entry.name} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </Card>

          {/* Clear Explanations of Results */}
          <Card>
            <CardHeader
              title="Understanding Your Body Analysis Results"
              subtitle="Plain-language interpretation of your BMI, BMR, Maintenance TDEE & Daily Target"
              badge={<Activity className="w-4 h-4 text-[#D6FF80]" />}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">1. BMI ({bmiValue})</span>
                  <span className="text-[#36E6B5] font-semibold">{metrics?.bmiCategory || 'Normal'}</span>
                </div>
                <p className="text-zinc-400 leading-relaxed">
                  Body Mass Index compares weight ({form.currentWeight} kg) to height ({form.height} cm).
                  For your height, the standard healthy range is{' '}
                  <strong className="text-zinc-200">
                    {metrics?.healthyWeightRange?.minKg ?? '--'}–{metrics?.healthyWeightRange?.maxKg ?? '--'} kg
                  </strong>
                  . Note: high muscle mass can elevate BMI even with low body fat.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">2. BMR ({metrics?.bmr ?? '--'} kcal)</span>
                  <span className="text-sky-400 font-semibold">Resting Burn</span>
                </div>
                <p className="text-zinc-400 leading-relaxed">
                  Basal Metabolic Rate is computed using the <strong className="text-zinc-200">Mifflin-St Jeor</strong>{' '}
                  equation. It represents the energy your body burns daily just to breathe, circulate blood,
                  and maintain organ function at complete rest.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">3. Maintenance ({metrics?.tdee ?? '--'} kcal)</span>
                  <span className="text-[#36E6B5] font-semibold">TDEE</span>
                </div>
                <p className="text-zinc-400 leading-relaxed">
                  Total Daily Energy Expenditure multiplies your BMR by your{' '}
                  <strong className="text-zinc-200 capitalize">{form.activityLevel.replace('_', ' ')}</strong>{' '}
                  activity factor. Eating near {metrics?.tdee ?? '--'} kcal/day keeps your body weight steady.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-gradient-to-br from-[#D6FF80]/10 to-[#0B0C0E] border border-[#D6FF80]/30 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">
                    4. Daily Target ({metrics?.dailyCalorieTarget ?? '--'} kcal)
                  </span>
                  <span className="text-[#D6FF80] font-semibold">
                    {metrics?.calorieAdjustment > 0 ? `+${metrics.calorieAdjustment}` : metrics?.calorieAdjustment ?? 0} kcal
                  </span>
                </div>
                <p className="text-zinc-300 leading-relaxed">
                  Adjusted from your maintenance calories for <strong className="text-white">{form.fitnessGoal}</strong>,
                  paired with <strong className="text-[#36E6B5]">{metrics?.proteinTarget ?? '--'}g protein</strong> to
                  support lean tissue and recovery.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
