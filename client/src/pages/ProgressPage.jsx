import { useState, useEffect, useCallback } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Line,
  ComposedChart,
  ReferenceLine,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  Scale,
  Droplets,
  Plus,
  RotateCcw,
  Trash2,
  Camera,
  Ruler,
  HeartPulse,
  Flame,
  Dumbbell,
  Target,
  TrendingUp,
} from 'lucide-react';
import api from '../api/axios';
import { Card, CardHeader } from '../components/common/Card';
import StatBadge from '../components/common/StatBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorAlert from '../components/common/ErrorAlert';
import Modal from '../components/common/Modal';

export default function ProgressPage() {
  const [logs, setLogs] = useState([]);
  const [summary, setSummary] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [analyticsDays, setAnalyticsDays] = useState(14);
  const [water, setWater] = useState({ amountMl: 0, targetMl: 3000, entries: [] });
  const [timeframe, setTimeframe] = useState('monthly');
  const [metric, setMetric] = useState('weight');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Log Progress Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    weight: '',
    bodyFatPercent: '',
    heartRate: '',
    steps: '',
    chest: '',
    waist: '',
    hips: '',
    arms: '',
    thighs: '',
    photoUrl: '',
    notes: '',
  });
  const [customWater, setCustomWater] = useState(350);

  const loadProgress = useCallback(async () => {
    try {
      setError('');
      const [progRes, waterRes, analyticsRes] = await Promise.all([
        api.get('/progress'),
        api.get('/water'),
        api.get(`/progress/analytics?days=${analyticsDays}`),
      ]);
      setLogs(progRes.data.logs || []);
      setSummary(progRes.data.summary);
      setWater(waterRes.data.waterLog || { amountMl: 0, targetMl: 3000, entries: [] });
      setAnalytics(analyticsRes.data);
      if (progRes.data.summary?.currentWeight) {
        setForm((f) => ({ ...f, weight: f.weight || progRes.data.summary.currentWeight }));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load progress logs.');
    } finally {
      setLoading(false);
    }
  }, [analyticsDays]);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError('Please select a progress photo under 2MB.');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((f) => ({ ...f, photoUrl: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitProgress = async (e) => {
    e.preventDefault();
    try {
      await api.post('/progress', {
        date: form.date,
        weight: Number(form.weight),
        bodyFatPercent: form.bodyFatPercent ? Number(form.bodyFatPercent) : undefined,
        heartRate: form.heartRate ? Number(form.heartRate) : undefined,
        steps: form.steps ? Number(form.steps) : undefined,
        measurements: {
          chest: form.chest ? Number(form.chest) : undefined,
          waist: form.waist ? Number(form.waist) : undefined,
          hips: form.hips ? Number(form.hips) : undefined,
          arms: form.arms ? Number(form.arms) : undefined,
          thighs: form.thighs ? Number(form.thighs) : undefined,
        },
        photoUrl: form.photoUrl,
        notes: form.notes,
      });
      setModalOpen(false);
      await loadProgress();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save progress entry.');
    }
  };

  const handleDeleteLog = async (id) => {
    try {
      await api.delete(`/progress/${id}`);
      await loadProgress();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete entry.');
    }
  };

  const handleAddWater = async (amountMl) => {
    try {
      const { data } = await api.post('/water', { amountMl });
      setWater(data.waterLog);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not log water.');
    }
  };

  const handleResetWater = async () => {
    try {
      const { data } = await api.post('/water/reset', {});
      setWater(data.waterLog);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reset water log.');
    }
  };

  if (loading) return <LoadingSpinner label="Loading progress & hydration history..." />;

  const cutoffDays = timeframe === 'weekly' ? 7 : 30;
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - cutoffDays);
  const chartData = logs
    .filter((l) => new Date(l.date) >= cutoffDate)
    .map((l) => ({
      ...l,
      label: new Date(l.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    }));

  const waterPct = Math.min(100, Math.round((water.amountMl / Math.max(water.targetMl, 1)) * 100));

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Progress &amp; Hydration</h2>
          <p className="text-xs text-zinc-400 mt-1">
            Track weight, BMI changes, body measurements, progress photos &amp; daily water intake
          </p>
        </div>

        <button type="button" onClick={() => setModalOpen(true)} className="fv-btn-primary">
          <Plus className="w-4 h-4" /> Log Weight &amp; Measurements
        </button>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs text-zinc-400">Current Weight</p>
          <p className="text-2xl font-extrabold text-white mt-1">
            {summary?.currentWeight ?? '--'} <span className="text-xs text-zinc-400">kg</span>
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-zinc-400">Target Weight</p>
          <p className="text-2xl font-extrabold text-[#36E6B5] mt-1">
            {summary?.targetWeight ?? '--'} <span className="text-xs text-zinc-400">kg</span>
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-zinc-400">Current BMI</p>
            <StatBadge label={summary?.bmiCategory || 'Normal'} variant="teal" />
          </div>
          <p className="text-2xl font-extrabold text-white mt-1">{summary?.currentBmi ?? '--'}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-zinc-400">Net Change</p>
          <p className="text-2xl font-extrabold text-[#D6FF80] mt-1">
            {summary?.totalWeightChange > 0
              ? `+${summary.totalWeightChange}`
              : summary?.totalWeightChange ?? 0}{' '}
            <span className="text-xs text-zinc-400">kg</span>
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Progress Chart */}
        <div className="xl:col-span-8">
          <Card>
            <CardHeader
              title="Weight & BMI Progress Chart"
              subtitle="Switch between weekly and monthly body composition trends"
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex bg-[#0B0C0E] border border-white/[0.08] rounded-xl p-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setTimeframe('weekly')}
                      className={`px-2.5 py-1 rounded-lg font-medium ${
                        timeframe === 'weekly'
                          ? 'bg-white/15 text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Weekly
                    </button>
                    <button
                      type="button"
                      onClick={() => setTimeframe('monthly')}
                      className={`px-2.5 py-1 rounded-lg font-medium ${
                        timeframe === 'monthly'
                          ? 'bg-white/15 text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Monthly
                    </button>
                  </div>
                  <div className="flex bg-[#0B0C0E] border border-white/[0.08] rounded-xl p-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setMetric('weight')}
                      className={`px-2.5 py-1 rounded-lg font-medium ${
                        metric === 'weight'
                          ? 'bg-[#D6FF80] text-[#050505]'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Weight
                    </button>
                    <button
                      type="button"
                      onClick={() => setMetric('bmi')}
                      className={`px-2.5 py-1 rounded-lg font-medium ${
                        metric === 'bmi'
                          ? 'bg-[#36E6B5] text-[#050505]'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      BMI
                    </button>
                  </div>
                </div>
              }
            />

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="progGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor={metric === 'weight' ? '#D6FF80' : '#36E6B5'}
                        stopOpacity={0.4}
                      />
                      <stop
                        offset="95%"
                        stopColor={metric === 'weight' ? '#D6FF80' : '#36E6B5'}
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    stroke="rgba(255,255,255,0.05)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#71717A', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={['auto', 'auto']}
                    tick={{ fill: '#71717A', fontSize: 11 }}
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
                  {metric === 'weight' && summary?.targetWeight && (
                    <ReferenceLine
                      y={summary.targetWeight}
                      stroke="#36E6B5"
                      strokeDasharray="4 4"
                      label={{ value: `Goal ${summary.targetWeight}kg`, fill: '#36E6B5', fontSize: 10 }}
                    />
                  )}
                  <Area
                    type="monotone"
                    dataKey={metric}
                    stroke={metric === 'weight' ? '#D6FF80' : '#36E6B5'}
                    strokeWidth={3}
                    fill="url(#progGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Daily Water Intake Tracker */}
        <div className="xl:col-span-4">
          <Card className="h-full flex flex-col justify-between">
            <div>
              <CardHeader
                title="Daily Water Intake"
                subtitle={`Target: ${(water.targetMl / 1000).toFixed(1)}L`}
                action={
                  <button
                    type="button"
                    onClick={handleResetWater}
                    className="p-2 rounded-xl bg-white/[0.05] text-zinc-400 hover:text-white"
                    title="Reset today's water"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                }
              />

              <div className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] mb-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Droplets className="w-5 h-5 text-[#36E6B5]" />
                    <span className="text-2xl font-extrabold text-white">
                      {water.amountMl} <span className="text-xs text-zinc-400">ml</span>
                    </span>
                  </div>
                  <span className="text-sm font-bold text-[#36E6B5]">{waterPct}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-white/[0.07] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#36E6B5] to-[#D6FF80] transition-all duration-500"
                    style={{ width: `${waterPct}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 mb-3">
                <button
                  type="button"
                  onClick={() => handleAddWater(250)}
                  className="fv-btn-teal py-2 text-xs"
                >
                  + 250 ml (Glass)
                </button>
                <button
                  type="button"
                  onClick={() => handleAddWater(500)}
                  className="fv-btn-primary py-2 text-xs"
                >
                  + 500 ml (Bottle)
                </button>
              </div>

              <div className="flex gap-2 mb-4">
                <input
                  type="number"
                  min={50}
                  step={50}
                  value={customWater}
                  onChange={(e) => setCustomWater(e.target.value)}
                  className="fv-input py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => handleAddWater(Number(customWater))}
                  className="fv-btn-ghost py-2 text-xs shrink-0"
                >
                  Add ml
                </button>
              </div>
            </div>

            <div className="border-t border-white/[0.06] pt-3">
              <p className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold mb-2">
                Today&apos;s Hydration Log
              </p>
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {(water.entries || []).length === 0 ? (
                  <p className="text-xs text-zinc-500">No entries logged today yet.</p>
                ) : (
                  water.entries
                    .slice()
                    .reverse()
                    .map((entry, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-xl bg-[#0B0C0E]"
                      >
                        <span className="text-zinc-300">{entry.amountMl} ml</span>
                        <span className="text-zinc-500">{entry.time}</span>
                      </div>
                    ))
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Interactive Analytics Suite: Calories, Protein, Workout Consistency & Goal Progress */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#D6FF80]" />
              Performance &amp; Nutrition Analytics
            </h3>
            <p className="text-xs text-zinc-400">
              Interactive MongoDB telemetry for calorie intake, protein consumption, workout consistency &amp; fitness goals
            </p>
          </div>
          <div className="flex items-center bg-[#121316] border border-white/[0.08] rounded-xl p-1 text-xs self-start">
            {[7, 14, 30].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setAnalyticsDays(d)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  analyticsDays === d
                    ? 'bg-[#D6FF80] text-[#050505]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {d}D
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 2: Calorie Intake vs Target */}
          <Card hover>
            <CardHeader
              title="Daily Calorie Intake vs Target"
              subtitle={`Avg ${analytics?.summary?.avgDailyCalories ?? 0} kcal/day • Adherence ${
                analytics?.summary?.calorieAdherencePct ?? 0
              }%`}
              badge={<Flame className="w-4 h-4 text-[#D6FF80]" />}
            />
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={analytics?.dailySeries || []}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: '#71717A', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#71717A', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#141519',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '14px',
                      fontSize: '12px',
                      color: '#fff',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="calories" name="Consumed (kcal)" fill="#D6FF80" radius={[6, 6, 0, 0]} />
                  <Line
                    type="monotone"
                    dataKey="calorieTarget"
                    name="Target (kcal)"
                    stroke="#36E6B5"
                    strokeWidth={2}
                    dot={false}
                    strokeDasharray="4 4"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Chart 3: Protein Consumption vs Target */}
          <Card hover>
            <CardHeader
              title="Protein Consumption Trend"
              subtitle={`Avg ${analytics?.summary?.avgDailyProtein ?? 0}g/day • Adherence ${
                analytics?.summary?.proteinAdherencePct ?? 0
              }%`}
              badge={<StatBadge label="Grams / Day" variant="teal" />}
            />
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={analytics?.dailySeries || []}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="proteinGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#36E6B5" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#36E6B5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: '#71717A', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#71717A', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#141519',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '14px',
                      fontSize: '12px',
                      color: '#fff',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Area
                    type="monotone"
                    dataKey="protein"
                    name="Protein (g)"
                    stroke="#36E6B5"
                    strokeWidth={2.5}
                    fill="url(#proteinGrad)"
                  />
                  <Line
                    type="monotone"
                    dataKey="proteinTarget"
                    name="Target (g)"
                    stroke="#D6FF80"
                    strokeWidth={2}
                    dot={false}
                    strokeDasharray="4 4"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Chart 4: Workout Consistency & Active Minutes */}
          <Card hover>
            <CardHeader
              title="Workout Consistency & Output"
              subtitle={`${analytics?.summary?.totalWorkouts ?? 0} of ${
                analytics?.summary?.expectedWorkouts ?? 0
              } target sessions (${analytics?.summary?.workoutConsistencyPct ?? 0}% consistency)`}
              badge={<Dumbbell className="w-4 h-4 text-[#D6FF80]" />}
            />
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics?.dailySeries || []}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: '#71717A', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#71717A', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#141519',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '14px',
                      fontSize: '12px',
                      color: '#fff',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="durationMinutes" name="Active Min" fill="#36E6B5" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="caloriesBurned" name="Burned (kcal)" fill="#D6FF80" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Chart 5: Fitness Goal Progress & Adherence */}
          <Card hover>
            <CardHeader
              title="Fitness Goal Progress"
              subtitle="Live completion across weight, training, nutrition & custom goals"
              badge={<Target className="w-4 h-4 text-[#36E6B5]" />}
            />
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { label: 'Weight Goal', pct: analytics?.summary?.weightGoalProgressPct ?? 0, color: '#D6FF80' },
                  { label: 'Workout Consistency', pct: analytics?.summary?.workoutConsistencyPct ?? 0, color: '#36E6B5' },
                  { label: 'Calorie Adherence', pct: analytics?.summary?.calorieAdherencePct ?? 0, color: '#60A5FA' },
                  { label: 'Protein Adherence', pct: analytics?.summary?.proteinAdherencePct ?? 0, color: '#FBBF24' },
                ].map((item) => (
                  <div key={item.label} className="p-3 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] text-center">
                    <p className="text-[10px] text-zinc-400 truncate">{item.label}</p>
                    <p className="text-xl font-extrabold mt-1" style={{ color: item.color }}>
                      {item.pct}%
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5 max-h-40 overflow-y-auto pr-1">
                {(analytics?.goalProgress || []).length === 0 ? (
                  <p className="text-xs text-zinc-500">Create active goals in Fitness Goals to track them here.</p>
                ) : (
                  analytics.goalProgress.map((g) => (
                    <div key={g._id} className="p-3 rounded-2xl bg-[#0B0C0E] border border-white/[0.06]">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-semibold text-white truncate">{g.title}</span>
                        <span className="text-[#D6FF80] font-bold shrink-0">
                          {g.currentValue} / {g.targetValue} {g.unit} ({g.progressPct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-white/[0.07] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#D6FF80] to-[#36E6B5] transition-all duration-500"
                          style={{ width: `${g.progressPct}%` }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* History & Measurements List */}
      <Card>
        <CardHeader
          title="Check-In & Measurement History"
          subtitle="Weight, BMI, body tape measurements, vitals & optional progress photos"
        />
        <div className="space-y-3">
          {logs
            .slice()
            .reverse()
            .map((log) => (
              <div
                key={log._id}
                className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  {log.photoUrl && (
                    <img
                      src={log.photoUrl}
                      alt="Progress"
                      className="w-16 h-16 rounded-xl object-cover border border-white/10 shrink-0"
                    />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-white flex items-center gap-1.5">
                        <Scale className="w-4 h-4 text-[#D6FF80]" />
                        {log.weight} kg
                      </span>
                      <StatBadge label={`BMI ${log.bmi}`} variant="teal" />
                      {log.bodyFatPercent && (
                        <StatBadge label={`${log.bodyFatPercent}% BF`} variant="muted" />
                      )}
                      {log.heartRate && (
                        <span className="text-xs text-rose-300 flex items-center gap-1">
                          <HeartPulse className="w-3.5 h-3.5" /> {log.heartRate} bpm
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">
                      {log.date}
                      {log.notes ? ` • ${log.notes}` : ''}
                    </p>
                    {log.measurements &&
                      Object.values(log.measurements).some((v) => v !== undefined && v !== null) && (
                        <div className="flex flex-wrap gap-3 text-[11px] text-zinc-400 mt-2">
                          <span className="flex items-center gap-1 text-zinc-300">
                            <Ruler className="w-3 h-3 text-[#D6FF80]" /> Measurements:
                          </span>
                          {log.measurements.chest && <span>Chest {log.measurements.chest}cm</span>}
                          {log.measurements.waist && <span>Waist {log.measurements.waist}cm</span>}
                          {log.measurements.hips && <span>Hips {log.measurements.hips}cm</span>}
                          {log.measurements.arms && <span>Arms {log.measurements.arms}cm</span>}
                          {log.measurements.thighs && <span>Thighs {log.measurements.thighs}cm</span>}
                        </div>
                      )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteLog(log._id)}
                  className="p-2 rounded-xl text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 self-end md:self-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
        </div>
      </Card>

      {/* Log Progress Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Log Progress Check-In"
        subtitle="BMI and calorie targets automatically recalculate from your latest weight"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmitProgress} className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Weight (kg) *</label>
              <input
                type="number"
                step="0.1"
                required
                value={form.weight}
                onChange={(e) => setForm((f) => ({ ...f, weight: e.target.value }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Body Fat % (opt)</label>
              <input
                type="number"
                step="0.1"
                value={form.bodyFatPercent}
                onChange={(e) => setForm((f) => ({ ...f, bodyFatPercent: e.target.value }))}
                className="fv-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Heart Rate BPM (opt)</label>
              <input
                type="number"
                value={form.heartRate}
                onChange={(e) => setForm((f) => ({ ...f, heartRate: e.target.value }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Daily Steps (opt)</label>
              <input
                type="number"
                value={form.steps}
                onChange={(e) => setForm((f) => ({ ...f, steps: e.target.value }))}
                className="fv-input"
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-zinc-400 mb-2">
              Body Measurements in cm (Optional)
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {['chest', 'waist', 'hips', 'arms', 'thighs'].map((part) => (
                <input
                  key={part}
                  type="number"
                  step="0.1"
                  placeholder={part.charAt(0).toUpperCase() + part.slice(1)}
                  value={form[part]}
                  onChange={(e) => setForm((f) => ({ ...f, [part]: e.target.value }))}
                  className="fv-input px-2.5 text-xs"
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Optional Progress Photo (under 2MB)
            </label>
            <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B0C0E] border border-dashed border-white/15 cursor-pointer hover:border-[#D6FF80]/50 text-xs text-zinc-300">
              <Camera className="w-4 h-4 text-[#D6FF80]" />
              <span>{form.photoUrl ? 'Photo attached — click to replace' : 'Upload progress photo'}</span>
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Notes</label>
            <input
              type="text"
              placeholder="Morning fasted weigh-in..."
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              className="fv-input"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="fv-btn-ghost">
              Cancel
            </button>
            <button type="submit" className="fv-btn-primary">
              Save Check-In
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
