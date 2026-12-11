import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Calculator, CheckCircle2, ArrowRight } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ErrorAlert from '../components/common/ErrorAlert';

const FITNESS_GOALS = [
  'Lean Body / Body Recomposition',
  'Muscle Building',
  'Fat Loss',
  'Weight Gain',
  'General Fitness',
];

const ACTIVITY_LEVELS = [
  { value: 'sedentary', label: 'Sedentary (Desk job, minimal exercise)' },
  { value: 'light', label: 'Lightly Active (1-3 workouts/week)' },
  { value: 'moderate', label: 'Moderately Active (3-5 workouts/week)' },
  { value: 'active', label: 'Very Active (6-7 intense sessions/week)' },
  { value: 'very_active', label: 'Athlete / Heavy Physical Training' },
];

const EXPERIENCE_LEVELS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

const DIETARY_PREFS = ['Balanced', 'Vegetarian', 'Non-Vegetarian', 'Eggetarian', 'Vegan'];

export default function OnboardingPage() {
  const { user, updateUserLocal } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    age: user?.age || 25,
    gender: user?.gender || 'male',
    height: user?.height || 174,
    currentWeight: user?.currentWeight || 72,
    targetWeight: user?.targetWeight || 68,
    activityLevel: user?.activityLevel || 'moderate',
    fitnessExperience: user?.fitnessExperience || 'beginner',
    fitnessGoal: user?.fitnessGoal || 'Lean Body / Body Recomposition',
    dietaryPreference: user?.dietaryPreference || 'Balanced',
    workoutDaysPerWeek: user?.workoutDaysPerWeek || 4,
    availableEquipment: user?.availableEquipment || 'Full Gym',
  });

  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.post('/users/calculate', form);
        setPreview(data.metrics);
      } catch {
        // ignore transient preview calc error
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [form]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.put('/auth/onboarding', form);
      updateUserLocal(data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save onboarding profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white py-10 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#D6FF80] to-[#36E6B5] flex items-center justify-center">
            <Zap className="w-5 h-5 text-[#050505] fill-[#050505]" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">
              Personalize Your <span className="text-[#D6FF80]">FitVerse</span> Plan
            </h1>
            <p className="text-xs text-zinc-400">
              Complete your biometrics so our Smart Fitness Calculator builds your exact targets.
            </p>
          </div>
        </div>

        <ErrorAlert message={error} onDismiss={() => setError('')} className="mb-6" />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form Column */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-2 bg-[#121316] border border-white/[0.08] rounded-3xl p-6 md:p-8 space-y-6"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">Age (years)</label>
                <input
                  type="number"
                  min={13}
                  max={110}
                  required
                  value={form.age}
                  onChange={(e) => handleChange('age', Number(e.target.value))}
                  className="fv-input"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">Gender</label>
                <select
                  value={form.gender}
                  onChange={(e) => handleChange('gender', e.target.value)}
                  className="fv-input"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">Height (cm)</label>
                <input
                  type="number"
                  min={100}
                  max={250}
                  required
                  value={form.height}
                  onChange={(e) => handleChange('height', Number(e.target.value))}
                  className="fv-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Current Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={25}
                  max={300}
                  required
                  value={form.currentWeight}
                  onChange={(e) => handleChange('currentWeight', Number(e.target.value))}
                  className="fv-input"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Target Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={25}
                  max={300}
                  required
                  value={form.targetWeight}
                  onChange={(e) => handleChange('targetWeight', Number(e.target.value))}
                  className="fv-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-2">Fitness Goal</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {FITNESS_GOALS.map((goal) => (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => handleChange('fitnessGoal', goal)}
                    className={`px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all text-left flex items-center justify-between ${
                      form.fitnessGoal === goal
                        ? 'bg-[#D6FF80]/15 border-[#D6FF80] text-[#D6FF80]'
                        : 'bg-[#0B0C0E] border-white/[0.08] text-zinc-300 hover:border-white/20'
                    }`}
                  >
                    <span>{goal}</span>
                    {form.fitnessGoal === goal && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Activity Level
                </label>
                <select
                  value={form.activityLevel}
                  onChange={(e) => handleChange('activityLevel', e.target.value)}
                  className="fv-input"
                >
                  {ACTIVITY_LEVELS.map((lvl) => (
                    <option key={lvl.value} value={lvl.value}>
                      {lvl.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Fitness Experience
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {EXPERIENCE_LEVELS.map((exp) => (
                    <button
                      key={exp.value}
                      type="button"
                      onClick={() => handleChange('fitnessExperience', exp.value)}
                      className={`py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                        form.fitnessExperience === exp.value
                          ? 'bg-[#36E6B5]/15 border-[#36E6B5] text-[#36E6B5]'
                          : 'bg-[#0B0C0E] border-white/[0.08] text-zinc-400'
                      }`}
                    >
                      {exp.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Workout Availability (Days/Week)
                </label>
                <select
                  value={form.workoutDaysPerWeek}
                  onChange={(e) => handleChange('workoutDaysPerWeek', Number(e.target.value))}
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
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Available Equipment
                </label>
                <select
                  value={form.availableEquipment}
                  onChange={(e) => handleChange('availableEquipment', e.target.value)}
                  className="fv-input"
                >
                  <option value="Full Gym">Full Gym</option>
                  <option value="Dumbbells & Bench">Dumbbells &amp; Bench</option>
                  <option value="Bodyweight / Home">Bodyweight / Home</option>
                  <option value="Resistance Bands">Resistance Bands</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-2">
                Dietary Preference
              </label>
              <div className="flex flex-wrap gap-2">
                {DIETARY_PREFS.map((pref) => (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => handleChange('dietaryPreference', pref)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                      form.dietaryPreference === pref
                        ? 'bg-[#D6FF80] text-[#050505] border-[#D6FF80]'
                        : 'bg-[#0B0C0E] border-white/[0.08] text-zinc-300 hover:border-white/20'
                    }`}
                  >
                    {pref}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" disabled={submitting} className="fv-btn-primary w-full py-3">
              {submitting ? 'Generating Your Dashboard...' : 'Save & Launch FitVerse'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Live Smart Calculator Preview */}
          <div className="bg-[#121316] border border-white/[0.08] rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="p-2.5 rounded-xl bg-[#D6FF80]/15 text-[#D6FF80]">
                  <Calculator className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Smart Calculator</h3>
                  <p className="text-[11px] text-zinc-400">Mifflin-St Jeor Equation</p>
                </div>
              </div>

              <div className="space-y-3 mt-6">
                <div className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] flex items-center justify-between">
                  <div>
                    <p className="text-xs text-zinc-400">Body Mass Index (BMI)</p>
                    <p className="text-[11px] text-[#36E6B5] font-medium">
                      {preview?.bmiCategory || 'Normal'}
                    </p>
                  </div>
                  <span className="text-2xl font-extrabold text-white">
                    {preview?.bmi ?? '--'}
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] flex items-center justify-between">
                  <div>
                    <p className="text-xs text-zinc-400">Basal Metabolic Rate</p>
                    <p className="text-[11px] text-zinc-500">Resting expenditure</p>
                  </div>
                  <span className="text-xl font-bold text-white">
                    {preview?.bmr ?? '--'} <span className="text-xs text-zinc-400">kcal</span>
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-gradient-to-br from-[#D6FF80]/15 to-[#36E6B5]/10 border border-[#D6FF80]/30">
                  <p className="text-xs text-zinc-300">Daily Calorie Target</p>
                  <p className="text-3xl font-extrabold text-[#D6FF80] mt-1">
                    {preview?.dailyCalorieTarget ?? '--'}{' '}
                    <span className="text-sm font-medium text-white">kcal/day</span>
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2.5 pt-2">
                  <div className="p-3 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] text-center">
                    <p className="text-[11px] text-zinc-400">Protein</p>
                    <p className="text-base font-bold text-[#D6FF80] mt-0.5">
                      {preview?.proteinTarget ?? '--'}g
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] text-center">
                    <p className="text-[11px] text-zinc-400">Carbs</p>
                    <p className="text-base font-bold text-[#36E6B5] mt-0.5">
                      {preview?.carbsTarget ?? '--'}g
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] text-center">
                    <p className="text-[11px] text-zinc-400">Fats</p>
                    <p className="text-base font-bold text-amber-300 mt-0.5">
                      {preview?.fatTarget ?? '--'}g
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/[0.07] text-[11px] text-zinc-500">
              Water Goal: <span className="text-zinc-300 font-semibold">{preview?.waterTargetMl ?? 3000} ml</span> •
              Daily Steps: <span className="text-zinc-300 font-semibold">{preview?.stepsTarget ?? 8500}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
