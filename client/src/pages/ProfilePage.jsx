import { useState, useEffect } from 'react';
import { User, Calculator, Save, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader } from '../components/common/Card';
import ErrorAlert from '../components/common/ErrorAlert';

const FITNESS_GOALS = [
  'Lean Body / Body Recomposition',
  'Muscle Building',
  'Fat Loss',
  'Weight Gain',
  'General Fitness',
];

const ACTIVITY_LEVELS = [
  { value: 'sedentary', label: 'Sedentary' },
  { value: 'light', label: 'Lightly Active' },
  { value: 'moderate', label: 'Moderately Active' },
  { value: 'active', label: 'Very Active' },
  { value: 'very_active', label: 'Athlete' },
];

export default function ProfilePage() {
  const { user, updateUserLocal } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    age: user?.age || 25,
    gender: user?.gender || 'male',
    height: user?.height || 175,
    currentWeight: user?.currentWeight || 74,
    targetWeight: user?.targetWeight || 70,
    activityLevel: user?.activityLevel || 'moderate',
    fitnessExperience: user?.fitnessExperience || 'intermediate',
    fitnessGoal: user?.fitnessGoal || 'Lean Body / Body Recomposition',
    dietaryPreference: user?.dietaryPreference || 'Balanced',
    workoutDaysPerWeek: user?.workoutDaysPerWeek || 4,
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
    }, 200);
    return () => clearTimeout(timer);
  }, [form]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSavedMsg('');
    try {
      const { data } = await api.put('/users/profile', form);
      updateUserLocal(data.user);
      setMetrics(data.metrics);
      setSavedMsg('Profile & Smart Fitness targets updated in MongoDB.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h2 className="text-2xl font-extrabold text-white">Profile &amp; Smart Fitness Calculator</h2>
        <p className="text-xs text-zinc-400 mt-1">
          Update your biometrics to recalculate BMI, BMR (Mifflin-St Jeor), and daily macro goals
        </p>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-2xl bg-[#36E6B5]/15 border border-[#36E6B5]/35 px-4 py-3 text-sm text-[#36E6B5]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="xl:col-span-7">
          <Card>
            <CardHeader
              title="Biometric Profile"
              subtitle={user?.email}
              badge={<User className="w-4 h-4 text-[#D6FF80]" />}
            />

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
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
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Age</label>
                  <input
                    type="number"
                    min={13}
                    max={110}
                    value={form.age}
                    onChange={(e) => setForm((f) => ({ ...f, age: Number(e.target.value) }))}
                    className="fv-input"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Height (cm)</label>
                  <input
                    type="number"
                    min={100}
                    max={250}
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
                    value={form.currentWeight}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, currentWeight: Number(e.target.value) }))
                    }
                    className="fv-input"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Target (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={form.targetWeight}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, targetWeight: Number(e.target.value) }))
                    }
                    className="fv-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Fitness Goal</label>
                  <select
                    value={form.fitnessGoal}
                    onChange={(e) => setForm((f) => ({ ...f, fitnessGoal: e.target.value }))}
                    className="fv-input"
                  >
                    {FITNESS_GOALS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Activity Level</label>
                  <select
                    value={form.activityLevel}
                    onChange={(e) => setForm((f) => ({ ...f, activityLevel: e.target.value }))}
                    className="fv-input"
                  >
                    {ACTIVITY_LEVELS.map((lvl) => (
                      <option key={lvl.value} value={lvl.value}>
                        {lvl.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Experience Level</label>
                  <select
                    value={form.fitnessExperience}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, fitnessExperience: e.target.value }))
                    }
                    className="fv-input"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Dietary Preference</label>
                  <select
                    value={form.dietaryPreference}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, dietaryPreference: e.target.value }))
                    }
                    className="fv-input"
                  >
                    <option value="Balanced">Balanced</option>
                    <option value="Vegetarian">Vegetarian</option>
                    <option value="Non-Vegetarian">Non-Vegetarian</option>
                    <option value="Eggetarian">Eggetarian</option>
                    <option value="Vegan">Vegan</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Workout Days / Week</label>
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
                  <label className="block text-xs text-zinc-400 mb-1">Available Equipment</label>
                  <select
                    value={form.availableEquipment}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, availableEquipment: e.target.value }))
                    }
                    className="fv-input"
                  >
                    <option value="Full Gym">Full Gym</option>
                    <option value="Dumbbells & Bench">Dumbbells &amp; Bench</option>
                    <option value="Bodyweight / Home">Bodyweight / Home</option>
                    <option value="Resistance Bands">Resistance Bands</option>
                  </select>
                </div>
              </div>

              <button type="submit" disabled={saving} className="fv-btn-primary w-full py-3 mt-2">
                <Save className="w-4 h-4" />
                {saving ? 'Updating & Recalculating...' : 'Save Profile & Recalculate'}
              </button>
            </div>
          </Card>
        </form>

        {/* Smart Fitness Calculator Breakdown */}
        <div className="xl:col-span-5">
          <Card className="h-full">
            <CardHeader
              title="Calculated Daily Targets"
              subtitle="Live Mifflin-St Jeor & BMI engine"
              badge={<Calculator className="w-4 h-4 text-[#36E6B5]" />}
            />

            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] flex items-center justify-between">
                <div>
                  <p className="text-xs text-zinc-400">Body Mass Index (BMI)</p>
                  <p className="text-xs font-semibold text-[#36E6B5]">
                    {metrics?.bmiCategory || 'Normal'}
                  </p>
                </div>
                <span className="text-2xl font-extrabold text-white">
                  {metrics?.bmi ?? user?.bmi}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] flex items-center justify-between">
                <div>
                  <p className="text-xs text-zinc-400">Basal Metabolic Rate (BMR)</p>
                  <p className="text-[11px] text-zinc-500">Resting daily energy</p>
                </div>
                <span className="text-xl font-bold text-white">
                  {metrics?.bmr ?? user?.bmr} <span className="text-xs text-zinc-400">kcal</span>
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] flex items-center justify-between">
                <div>
                  <p className="text-xs text-zinc-400">Maintenance TDEE</p>
                  <p className="text-[11px] text-zinc-500">Activity-adjusted burn</p>
                </div>
                <span className="text-xl font-bold text-white">
                  {metrics?.tdee ?? '--'} <span className="text-xs text-zinc-400">kcal</span>
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-gradient-to-br from-[#D6FF80]/15 to-[#36E6B5]/10 border border-[#D6FF80]/35">
                <p className="text-xs text-zinc-300">Goal-Adjusted Calorie Target</p>
                <p className="text-3xl font-extrabold text-[#D6FF80] mt-1">
                  {metrics?.dailyCalorieTarget ?? user?.dailyCalorieTarget}{' '}
                  <span className="text-sm font-medium text-white">kcal/day</span>
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-1">
                <div className="p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] text-center">
                  <p className="text-xs text-zinc-400">Protein</p>
                  <p className="text-lg font-extrabold text-[#D6FF80] mt-1">
                    {metrics?.proteinTarget ?? user?.proteinTarget}g
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] text-center">
                  <p className="text-xs text-zinc-400">Carbs</p>
                  <p className="text-lg font-extrabold text-[#36E6B5] mt-1">
                    {metrics?.carbsTarget ?? user?.carbsTarget}g
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] text-center">
                  <p className="text-xs text-zinc-400">Fats</p>
                  <p className="text-lg font-extrabold text-amber-300 mt-1">
                    {metrics?.fatTarget ?? user?.fatTarget}g
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
