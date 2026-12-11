import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Dumbbell,
  Play,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Search,
  History,
  Trash2,
  Plus,
  HeartPulse,
  Footprints,
  Info,
  Sparkles,
  CalendarDays,
  Timer,
  Video,
  Pencil,
  RotateCcw,
  Pause,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader } from '../components/common/Card';
import SmartImage from '../components/common/SmartImage';
import StatBadge from '../components/common/StatBadge';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorAlert from '../components/common/ErrorAlert';
import Body3DModel from '../components/three/Body3DModel';

const CATEGORIES = ['All', 'Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Abs', 'Cardio'];
const LEVELS = ['all', 'beginner', 'intermediate', 'advanced'];
const GOALS = [
  'Lean Body / Body Recomposition',
  'Muscle Building',
  'Fat Loss',
  'Weight Gain',
  'General Fitness',
];
const EQUIPMENT_LIST = ['Full Gym', 'Dumbbells & Bench', 'Bodyweight / Home', 'Resistance Bands'];

export default function WorkoutsPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState('schedule');
  const [schedule, setSchedule] = useState(null);
  const [plans, setPlans] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [history, setHistory] = useState([]);

  const [genConfig, setGenConfig] = useState({
    fitnessGoal: user?.fitnessGoal || 'Muscle Building',
    experience: user?.fitnessExperience || 'intermediate',
    daysPerWeek: user?.workoutDaysPerWeek || 4,
    equipment: user?.availableEquipment || 'Full Gym',
    targetMuscleGroups: [],
  });
  const [generating, setGenerating] = useState(false);
  const [show3DRig, setShow3DRig] = useState(true);

  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('all');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [showVideo, setShowVideo] = useState(false);
  const [restRemaining, setRestRemaining] = useState(60);
  const [restRunning, setRestRunning] = useState(false);
  const [editingLog, setEditingLog] = useState(null);
  const [editLogForm, setEditLogForm] = useState({
    title: '',
    category: 'Chest',
    durationMinutes: 45,
    caloriesBurned: 320,
    steps: 0,
    heartRate: '',
    notes: '',
  });
  const [activeSession, setActiveSession] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [sessionForm, setSessionForm] = useState({
    caloriesBurned: 320,
    steps: 4500,
    heartRate: '',
    notes: '',
  });
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickForm, setQuickForm] = useState({
    title: 'Strength Training Session',
    category: 'Chest',
    durationMinutes: 45,
    caloriesBurned: 340,
    steps: 4200,
    heartRate: '',
    notes: '',
  });

  const loadData = useCallback(async () => {
    try {
      setError('');
      const [schedRes, plansRes, exRes, histRes] = await Promise.all([
        api.get('/workouts/schedule'),
        api.get('/workouts/plans'),
        api.get('/workouts/exercises'),
        api.get('/workouts/history'),
      ]);
      setSchedule(schedRes.data.schedule);
      setPlans(plansRes.data.plans || []);
      setExercises(exRes.data.exercises || []);
      setHistory(histRes.data.logs || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load workouts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const qSearch = searchParams.get('search');
    if (qSearch) {
      setSearch(qSearch);
      setTab('exercises');
    }
  }, [searchParams]);

  // Live timer for active workout
  useEffect(() => {
    if (!activeSession) return;
    const interval = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [activeSession]);

  // Rest countdown timer in Exercise Modal
  useEffect(() => {
    if (!restRunning) return;
    const interval = setInterval(() => {
      setRestRemaining((prev) => {
        if (prev <= 1) {
          setRestRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [restRunning]);

  const toggleTargetMuscle = (muscle) => {
    setGenConfig((c) => ({
      ...c,
      targetMuscleGroups: c.targetMuscleGroups.includes(muscle)
        ? c.targetMuscleGroups.filter((m) => m !== muscle)
        : [...c.targetMuscleGroups, muscle],
    }));
  };

  const handleGenerateSchedule = async () => {
    setGenerating(true);
    setError('');
    try {
      const { data } = await api.post('/workouts/schedule/generate', genConfig);
      setSchedule(data.schedule);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate weekly workout schedule.');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleDay = async (dayNumber) => {
    if (!schedule?._id) return;
    try {
      const { data } = await api.put(
        `/workouts/schedule/${schedule._id}/day/${dayNumber}/complete`
      );
      setSchedule(data.schedule);
      if (data.workoutLog) {
        setHistory((prev) => [data.workoutLog, ...prev]);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update workout day.');
    }
  };

  const handleToggleExerciseInSchedule = async (dayNumber, exerciseItemId) => {
    if (!schedule?._id) return;
    try {
      const { data } = await api.put(
        `/workouts/schedule/${schedule._id}/day/${dayNumber}/exercise/${exerciseItemId}`
      );
      setSchedule(data.schedule);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not toggle exercise.');
    }
  };

  const handleStartPlan = useCallback(async (plan) => {
    try {
      const { data } = await api.post('/workouts/start', {
        workoutPlanId: plan._id,
        title: plan.title,
        category: plan.goal,
      });
      setElapsedSeconds(0);
      setSessionForm({
        caloriesBurned: plan.estimatedCalories || 320,
        steps: 5000,
        heartRate: '',
        notes: '',
      });
      setActiveSession(data.workoutLog);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to start workout.');
    }
  }, []);

  useEffect(() => {
    const startPlanId = searchParams.get('startPlan');
    if (startPlanId && plans.length > 0 && !activeSession) {
      const target = plans.find((p) => p._id === startPlanId);
      if (target) {
        handleStartPlan(target);
        searchParams.delete('startPlan');
        setSearchParams(searchParams, { replace: true });
      }
    }
  }, [plans, searchParams, activeSession, handleStartPlan, setSearchParams]);

  const handleCompleteWorkout = async (e) => {
    e.preventDefault();
    if (!activeSession) return;
    try {
      const mins = Math.max(15, Math.round(elapsedSeconds / 60) || 35);
      await api.put(`/workouts/${activeSession._id}/complete`, {
        durationMinutes: mins,
        caloriesBurned: Number(sessionForm.caloriesBurned),
        steps: Number(sessionForm.steps || 0),
        heartRate: sessionForm.heartRate ? Number(sessionForm.heartRate) : undefined,
        exercisesCompleted: activeSession.exercisesCompleted,
        notes: sessionForm.notes,
      });
      setActiveSession(null);
      await loadData();
      setTab('history');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to complete workout.');
    }
  };

  const handleQuickLog = async (e) => {
    e.preventDefault();
    try {
      await api.post('/workouts/quick', {
        ...quickForm,
        durationMinutes: Number(quickForm.durationMinutes),
        caloriesBurned: Number(quickForm.caloriesBurned),
        steps: Number(quickForm.steps || 0),
        heartRate: quickForm.heartRate ? Number(quickForm.heartRate) : undefined,
      });
      setQuickOpen(false);
      await loadData();
      setTab('history');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to log workout.');
    }
  };

  const handleDeleteLog = async (id) => {
    try {
      await api.delete(`/workouts/history/${id}`);
      setHistory((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete workout log.');
    }
  };

  const openEditLog = (log) => {
    setEditingLog(log);
    setEditLogForm({
      title: log.title || '',
      category: log.category || 'Mixed',
      durationMinutes: log.durationMinutes || 40,
      caloriesBurned: log.caloriesBurned || 300,
      steps: log.steps || 0,
      heartRate: log.heartRate || '',
      notes: log.notes || '',
    });
  };

  const handleUpdateLog = async (e) => {
    e.preventDefault();
    if (!editingLog) return;
    try {
      const { data } = await api.put(`/workouts/history/${editingLog._id}`, {
        ...editLogForm,
        durationMinutes: Number(editLogForm.durationMinutes),
        caloriesBurned: Number(editLogForm.caloriesBurned),
        steps: Number(editLogForm.steps || 0),
        heartRate: editLogForm.heartRate === '' ? '' : Number(editLogForm.heartRate),
      });
      setHistory((prev) =>
        prev.map((item) => (item._id === editingLog._id ? data.workoutLog : item))
      );
      setEditingLog(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update workout log.');
    }
  };

  const filteredPlans = plans.filter((p) => level === 'all' || p.level === level);
  const filteredExercises = exercises.filter((ex) => {
    const matchCat = category === 'All' || ex.category === category;
    const matchLvl = level === 'all' || ex.difficulty === level;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      ex.name.toLowerCase().includes(q) ||
      ex.muscleGroup.toLowerCase().includes(q) ||
      ex.category.toLowerCase().includes(q);
    return matchCat && matchLvl && matchSearch;
  });

  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const openExerciseModal = (ex) => {
    setShowVideo(false);
    setRestRunning(false);
    setRestRemaining(ex.restSeconds || 60);
    setSelectedExercise(ex);
  };

  if (loading) return <LoadingSpinner label="Loading personalized workout planner & library..." />;

  const trainingDays = (schedule?.days || []).filter((d) => !d.isRestDay);
  const completedDays = trainingDays.filter((d) => d.completed).length;
  const weekPct = trainingDays.length ? Math.round((completedDays / trainingDays.length) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">
            Personalized <span className="text-[#D6FF80]">Workout Planner</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Weekly splits covering Chest, Back, Shoulders, Arms, Legs, Abs &amp; Cardio
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex flex-wrap items-center bg-[#121316] border border-white/[0.08] rounded-2xl p-1 text-xs">
            {[
              { id: 'schedule', label: 'Weekly Schedule' },
              { id: 'plans', label: 'Split Templates' },
              { id: 'exercises', label: 'Exercise Library' },
              { id: 'history', label: `History (${history.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-xl font-semibold transition-all ${
                  tab === t.id
                    ? 'bg-[#D6FF80] text-[#050505]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button type="button" onClick={() => setQuickOpen(true)} className="fv-btn-teal text-xs">
            <Plus className="w-4 h-4" /> Log Workout
          </button>
        </div>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {/* Active Workout Banner */}
      {activeSession && (
        <div className="rounded-3xl bg-gradient-to-r from-[#D6FF80]/15 via-[#121316] to-[#36E6B5]/15 border border-[#D6FF80]/40 p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#D6FF80] text-[#050505] flex items-center justify-center font-extrabold text-sm">
              {formatTimer(elapsedSeconds)}
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider font-bold text-[#D6FF80]">
                Active Session In Progress
              </span>
              <h3 className="text-lg font-bold text-white">{activeSession.title}</h3>
              <p className="text-xs text-zinc-400">
                {activeSession.exercisesCompleted?.length || 0} exercises queued
              </p>
            </div>
          </div>

          <form
            onSubmit={handleCompleteWorkout}
            className="flex flex-wrap items-center gap-2.5 w-full md:w-auto"
          >
            <input
              type="number"
              placeholder="kcal"
              value={sessionForm.caloriesBurned}
              onChange={(e) =>
                setSessionForm((f) => ({ ...f, caloriesBurned: e.target.value }))
              }
              className="fv-input w-24 text-xs py-2"
              title="Estimated calories burned"
            />
            <input
              type="number"
              placeholder="BPM (opt)"
              value={sessionForm.heartRate}
              onChange={(e) => setSessionForm((f) => ({ ...f, heartRate: e.target.value }))}
              className="fv-input w-28 text-xs py-2"
              title="Optional heart rate BPM"
            />
            <button type="submit" className="fv-btn-primary py-2">
              <CheckCircle2 className="w-4 h-4" /> Complete Workout
            </button>
          </form>
        </div>
      )}

      {/* TAB 1: Personalized Weekly Workout Schedule */}
      {tab === 'schedule' && (
        <div className="space-y-6">
          {/* Generator Controls */}
          <Card className="p-5">
            <CardHeader
              title="Advanced Workout Generator"
              subtitle="Customize goal, fitness level, target muscle groups, weekly workout days & equipment"
              badge={<CalendarDays className="w-4 h-4 text-[#D6FF80]" />}
              action={
                <button
                  type="button"
                  onClick={() => setShow3DRig((v) => !v)}
                  className="fv-btn-ghost py-1.5 px-3 text-xs"
                >
                  {show3DRig ? 'Hide 3D Muscle Rig' : '3D Muscle Preview'}
                </button>
              }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <select
                value={genConfig.fitnessGoal}
                onChange={(e) =>
                  setGenConfig((c) => ({ ...c, fitnessGoal: e.target.value }))
                }
                className="fv-input text-xs"
              >
                {GOALS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>

              <select
                value={genConfig.experience}
                onChange={(e) =>
                  setGenConfig((c) => ({ ...c, experience: e.target.value }))
                }
                className="fv-input text-xs capitalize"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>

              <select
                value={genConfig.daysPerWeek}
                onChange={(e) =>
                  setGenConfig((c) => ({ ...c, daysPerWeek: Number(e.target.value) }))
                }
                className="fv-input text-xs"
              >
                {[2, 3, 4, 5, 6, 7].map((d) => (
                  <option key={d} value={d}>
                    {d} Days / Week
                  </option>
                ))}
              </select>

              <select
                value={genConfig.equipment}
                onChange={(e) =>
                  setGenConfig((c) => ({ ...c, equipment: e.target.value }))
                }
                className="fv-input text-xs"
              >
                {EQUIPMENT_LIST.map((eq) => (
                  <option key={eq} value={eq}>
                    {eq}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleGenerateSchedule}
                disabled={generating}
                className="fv-btn-primary text-xs w-full"
              >
                <Sparkles className="w-4 h-4" />
                {generating ? 'Generating...' : 'Generate Schedule'}
              </button>
            </div>

            {/* Target Muscle Group Selector */}
            <div className="mt-4 pt-3.5 border-t border-white/[0.06]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Target Muscle Groups{' '}
                  <span className="text-zinc-500 normal-case">
                    ({genConfig.targetMuscleGroups.length === 0 ? 'Balanced Full Split' : `${genConfig.targetMuscleGroups.length} selected`})
                  </span>
                </span>
                {genConfig.targetMuscleGroups.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setGenConfig((c) => ({ ...c, targetMuscleGroups: [] }))}
                    className="text-[11px] text-[#36E6B5] hover:underline"
                  >
                    Reset to Balanced Split
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.filter((c) => c !== 'All').map((muscle) => {
                  const selected = genConfig.targetMuscleGroups.includes(muscle);
                  return (
                    <button
                      key={muscle}
                      type="button"
                      onClick={() => toggleTargetMuscle(muscle)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                        selected
                          ? 'bg-red-600 text-white border-red-500 shadow-[0_0_16px_rgba(239,68,68,0.35)]'
                          : 'bg-[#0B0C0E] border-white/[0.08] text-zinc-300 hover:border-white/25'
                      }`}
                    >
                      {muscle}
                    </button>
                  );
                })}
              </div>
            </div>

            {show3DRig && (
              <div className="mt-4">
                <Body3DModel
                  bmi={user?.bmi || 23.5}
                  bmr={user?.bmr || 1700}
                  dailyCalorieTarget={user?.dailyCalorieTarget || 2200}
                  fitnessGoal={genConfig.fitnessGoal}
                  highlightedMuscles={genConfig.targetMuscleGroups}
                  onToggleMuscle={toggleTargetMuscle}
                />
              </div>
            )}

            {schedule && (
              <div className="mt-4 pt-4 border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-white">{schedule.title}</p>
                  <p className="text-[11px] text-zinc-400">
                    Weekly completion: {completedDays} / {trainingDays.length} training sessions
                  </p>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-64">
                  <div className="flex-1 h-2 rounded-full bg-white/[0.07] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#D6FF80] to-[#36E6B5] transition-all duration-500"
                      style={{ width: `${weekPct}%` }}
                    />
                  </div>
                  <span className="text-xs font-extrabold text-[#D6FF80]">{weekPct}%</span>
                </div>
              </div>
            )}
          </Card>

          {/* 7-Day Grid */}
          {schedule && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {(schedule.days || []).map((day) => (
                <Card
                  key={day.dayNumber}
                  className={
                    day.completed
                      ? 'border-[#36E6B5]/45 bg-[#121316]'
                      : day.isRestDay
                      ? 'opacity-85'
                      : ''
                  }
                >
                  <div className="flex items-start justify-between gap-3 mb-3 pb-3 border-b border-white/[0.06]">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-[#D6FF80]">
                          {day.dayName}
                        </span>
                        {day.isRestDay ? (
                          <StatBadge label="Rest & Recovery" variant="muted" />
                        ) : (
                          (day.muscleGroups || []).map((mg) => (
                            <StatBadge key={mg} label={mg} variant="teal" />
                          ))
                        )}
                      </div>
                      <h3 className="text-base font-bold text-white">{day.focus}</h3>
                      {!day.isRestDay && (
                        <p className="text-[11px] text-zinc-400 mt-0.5 flex items-center gap-3">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#36E6B5]" /> {day.estimatedMinutes} min
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Flame className="w-3 h-3 text-[#D6FF80]" /> ~{day.estimatedCalories}{' '}
                            kcal
                          </span>
                        </p>
                      )}
                    </div>

                    {!day.isRestDay && (
                      <button
                        type="button"
                        onClick={() => handleToggleDay(day.dayNumber)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all shrink-0 ${
                          day.completed
                            ? 'bg-[#36E6B5] text-[#050505]'
                            : 'bg-white/[0.06] text-zinc-200 hover:bg-[#D6FF80] hover:text-[#050505]'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {day.completed ? 'Completed' : 'Mark Done'}
                      </button>
                    )}
                  </div>

                  {day.isRestDay ? (
                    <p className="text-xs text-zinc-400 py-3">
                      Light walking, foam rolling, stretching, and hydration focus to maximize muscle recovery.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {(day.exercises || []).map((ex) => (
                        <div
                          key={ex._id}
                          className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                            ex.completed
                              ? 'bg-[#36E6B5]/5 border-[#36E6B5]/30'
                              : 'bg-[#0B0C0E] border-white/[0.06]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleExerciseInSchedule(day.dayNumber, ex._id)
                              }
                              className="text-[#36E6B5] shrink-0"
                              title="Toggle exercise completed"
                            >
                              {ex.completed ? (
                                <CheckCircle2 className="w-5 h-5" />
                              ) : (
                                <Circle className="w-5 h-5 text-zinc-600 hover:text-[#D6FF80]" />
                              )}
                            </button>

                            <SmartImage
                              src={ex.imageUrl}
                              alt={ex.name}
                              fallbackType="exercise"
                              className="w-12 h-12 rounded-xl object-cover shrink-0 cursor-pointer"
                            />

                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() =>
                                  openExerciseModal({
                                    ...ex,
                                    defaultSets: ex.sets,
                                    defaultReps: ex.reps,
                                  })
                                }
                                className="text-xs font-bold text-white hover:text-[#D6FF80] text-left truncate block max-w-full"
                              >
                                {ex.name}
                              </button>
                              <p className="text-[11px] text-zinc-400 truncate">
                                {ex.muscleGroup} • {ex.equipment}
                              </p>
                              <p className="text-[11px] font-semibold text-[#D6FF80] mt-0.5 flex items-center gap-2">
                                <span>
                                  {ex.sets} sets × {ex.reps}
                                </span>
                                <span className="text-[#36E6B5] inline-flex items-center gap-0.5">
                                  <Timer className="w-3 h-3" /> {ex.restSeconds}s rest
                                </span>
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              openExerciseModal({
                                ...ex,
                                defaultSets: ex.sets,
                                defaultReps: ex.reps,
                              })
                            }
                            className="p-2 rounded-xl bg-white/[0.05] text-zinc-300 hover:text-white shrink-0"
                            title="Instructions & Video"
                          >
                            <Info className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Split Templates */}
      {tab === 'plans' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevel(lvl)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize border transition-all ${
                  level === lvl
                    ? 'bg-[#36E6B5]/15 border-[#36E6B5] text-[#36E6B5]'
                    : 'bg-[#121316] border-white/[0.08] text-zinc-400 hover:text-white'
                }`}
              >
                {lvl === 'all' ? 'All Levels' : lvl}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {filteredPlans.map((plan) => (
              <Card key={plan._id} hover className="flex flex-col justify-between overflow-hidden p-0">
                <div>
                  <div className="relative h-44 bg-[#0B0C0E] overflow-hidden">
                    <SmartImage
                      src={plan.imageUrl}
                      alt={plan.title}
                      fallbackType="exercise"
                      className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#121316] via-[#121316]/30 to-transparent" />
                    <div className="absolute top-3 left-3 flex gap-2">
                      <StatBadge label={plan.level} variant="lime" />
                      <StatBadge label={plan.goal} variant="teal" />
                    </div>
                  </div>

                  <div className="p-5">
                    <h3 className="text-lg font-bold text-white">{plan.title}</h3>
                    <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                      {plan.description}
                    </p>

                    <div className="flex items-center gap-4 text-xs text-zinc-300 mt-4">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#36E6B5]" />
                        {plan.durationMinutes} min
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5 text-[#D6FF80]" />
                        {plan.estimatedCalories} kcal
                      </span>
                      <span className="text-zinc-400">{plan.daysPerWeek} days/wk</span>
                    </div>

                    <div className="mt-4 pt-4 border-t border-white/[0.06] space-y-2">
                      <p className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
                        Included Exercises
                      </p>
                      {(plan.exercises || []).slice(0, 4).map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between text-xs text-zinc-300"
                        >
                          <span className="truncate pr-2">
                            {item.exercise?.name || 'Exercise'}
                          </span>
                          <span className="text-zinc-400 shrink-0">
                            {item.sets} × {item.reps}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0">
                  <button
                    type="button"
                    onClick={() => handleStartPlan(plan)}
                    className="fv-btn-primary w-full"
                  >
                    <Play className="w-4 h-4 fill-[#050505]" /> Start Live Workout
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Exercise Library */}
      {tab === 'exercises' && (
        <div className="space-y-5">
          <div className="flex flex-col md:flex-row gap-3 justify-between">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    category === cat
                      ? 'bg-[#D6FF80] text-[#050505] border-[#D6FF80]'
                      : 'bg-[#121316] border-white/[0.08] text-zinc-400 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter exercises or muscles..."
                className="fv-input pl-10 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredExercises.map((ex) => (
              <Card key={ex._id} hover className="overflow-hidden p-0 flex flex-col justify-between">
                <div>
                  <div className="relative h-40 bg-[#0B0C0E]">
                    <SmartImage
                      src={ex.imageUrl}
                      alt={ex.name}
                      fallbackType="exercise"
                      className="w-full h-full object-cover opacity-80"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#121316] via-transparent to-transparent" />
                    <div className="absolute top-3 left-3 flex gap-2">
                      <StatBadge label={ex.category} variant="teal" />
                      <StatBadge label={ex.difficulty} variant="muted" />
                    </div>
                  </div>
                  <div className="p-4">
                    <h4 className="text-base font-bold text-white">{ex.name}</h4>
                    <p className="text-xs text-zinc-400 mt-1">{ex.muscleGroup}</p>
                    <div className="flex items-center justify-between text-xs text-zinc-300 mt-3 pt-3 border-t border-white/[0.06]">
                      <span>Equipment: {ex.equipment}</span>
                      <span className="text-[#D6FF80] font-semibold">
                        {ex.defaultSets} × {ex.defaultReps} • {ex.restSeconds || 60}s rest
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-4 pt-0 flex gap-2">
                  <button
                    type="button"
                    onClick={() => openExerciseModal(ex)}
                    className="fv-btn-ghost flex-1 py-2 text-xs"
                  >
                    <Info className="w-3.5 h-3.5" /> Form &amp; Video
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await api.post('/workouts/quick', {
                        title: ex.name,
                        category: ex.category,
                        durationMinutes: ex.durationMinutes || 15,
                        caloriesBurned: (ex.caloriesBurnedPerSet || 18) * (ex.defaultSets || 3),
                        exercisesCompleted: [
                          {
                            exercise: ex._id,
                            name: ex.name,
                            setsCompleted: ex.defaultSets,
                            repsCompleted: ex.defaultReps,
                          },
                        ],
                      });
                      await loadData();
                      setTab('history');
                    }}
                    className="fv-btn-primary py-2 px-3.5 text-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Complete
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Workout History */}
      {tab === 'history' && (
        <Card>
          <div className="flex items-center gap-2.5 mb-5">
            <History className="w-5 h-5 text-[#D6FF80]" />
            <h3 className="text-lg font-bold text-white">Completed &amp; Logged Sessions</h3>
          </div>

          {history.length === 0 ? (
            <p className="text-sm text-zinc-400 py-8 text-center">
              No workouts logged yet. Complete a day in your weekly schedule or log a session!
            </p>
          ) : (
            <div className="space-y-3">
              {history.map((log) => (
                <div
                  key={log._id}
                  className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h4 className="text-sm font-bold text-white">{log.title}</h4>
                      <StatBadge
                        label={log.status === 'completed' ? 'Completed' : 'In Progress'}
                        variant={log.status === 'completed' ? 'lime' : 'amber'}
                      />
                      <StatBadge label={log.category} variant="teal" />
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">
                      {new Date(log.completedAt || log.startedAt).toLocaleString()}
                      {log.notes ? ` • ${log.notes}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-zinc-300">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#36E6B5]" />
                      {log.durationMinutes} min
                    </span>
                    <span className="flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-[#D6FF80]" />
                      {log.caloriesBurned} kcal
                    </span>
                    {log.steps > 0 && (
                      <span className="flex items-center gap-1">
                        <Footprints className="w-3.5 h-3.5 text-zinc-400" />
                        {log.steps}
                      </span>
                    )}
                    {log.heartRate && (
                      <span className="flex items-center gap-1 text-rose-300">
                        <HeartPulse className="w-3.5 h-3.5" />
                        {log.heartRate} bpm
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => openEditLog(log)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-[#D6FF80] hover:bg-white/[0.06] transition-colors"
                      title="Edit workout log"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteLog(log._id)}
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      title="Delete log"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Exercise Detail & Demo Modal */}
      <Modal
        isOpen={Boolean(selectedExercise)}
        onClose={() => setSelectedExercise(null)}
        title={selectedExercise?.name}
        subtitle={`${selectedExercise?.category} • Primary: ${selectedExercise?.muscleGroup}`}
        maxWidth="max-w-xl"
      >
        {selectedExercise && (
          <div className="space-y-4">
            <div className="relative">
              {showVideo && selectedExercise.videoUrl ? (
                <div className="aspect-video rounded-2xl overflow-hidden border border-white/10 bg-black">
                  <iframe
                    src={selectedExercise.videoUrl}
                    title={selectedExercise.name}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <SmartImage
                  src={selectedExercise.imageUrl}
                  alt={selectedExercise.name}
                  fallbackType="exercise"
                  className="w-full h-52 object-cover rounded-2xl border border-white/10"
                />
              )}

              {selectedExercise.videoUrl && (
                <button
                  type="button"
                  onClick={() => setShowVideo((v) => !v)}
                  className="mt-2.5 fv-btn-teal py-1.5 px-3 text-xs"
                >
                  <Video className="w-3.5 h-3.5" />
                  {showVideo ? 'Show Photo' : 'Watch Demonstration Video'}
                </button>
              )}
            </div>

            {selectedExercise.secondaryMuscles && (
              <p className="text-xs text-zinc-400">
                Secondary muscles:{' '}
                <strong className="text-zinc-200">{selectedExercise.secondaryMuscles}</strong>
              </p>
            )}

            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="p-3 rounded-xl bg-[#0B0C0E] border border-white/[0.06]">
                <p className="text-[11px] text-zinc-400">Sets</p>
                <p className="text-sm font-bold text-[#D6FF80]">
                  {selectedExercise.defaultSets || selectedExercise.sets}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#0B0C0E] border border-white/[0.06]">
                <p className="text-[11px] text-zinc-400">Reps</p>
                <p className="text-sm font-bold text-[#36E6B5]">
                  {selectedExercise.defaultReps || selectedExercise.reps}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#0B0C0E] border border-white/[0.06]">
                <p className="text-[11px] text-zinc-400">Rest</p>
                <p className="text-sm font-bold text-white">
                  {selectedExercise.restSeconds || 60}s
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#0B0C0E] border border-white/[0.06]">
                <p className="text-[11px] text-zinc-400">Equipment</p>
                <p className="text-xs font-semibold text-white truncate">
                  {selectedExercise.equipment}
                </p>
              </div>
            </div>

            {/* Interactive Rest Period Timer */}
            <div className="p-3.5 rounded-2xl bg-[#0B0C0E] border border-[#36E6B5]/25 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Timer className="w-4 h-4 text-[#36E6B5]" />
                <div>
                  <p className="text-xs font-bold text-white">Rest Timer</p>
                  <p className="text-[11px] text-zinc-400">
                    Recommended rest: {selectedExercise.restSeconds || 60}s between sets
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`font-mono text-base font-extrabold px-2.5 py-1 rounded-xl ${
                    restRemaining === 0
                      ? 'bg-[#D6FF80] text-[#050505]'
                      : 'bg-white/[0.06] text-[#36E6B5]'
                  }`}
                >
                  {restRemaining === 0 ? 'GO!' : `${restRemaining}s`}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (restRemaining === 0) setRestRemaining(selectedExercise.restSeconds || 60);
                    setRestRunning((r) => !r);
                  }}
                  className="p-2 rounded-xl bg-[#36E6B5] text-[#050505] hover:bg-[#57efd4]"
                  title={restRunning ? 'Pause timer' : 'Start rest timer'}
                >
                  {restRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRestRunning(false);
                    setRestRemaining(selectedExercise.restSeconds || 60);
                  }}
                  className="p-2 rounded-xl bg-white/[0.06] text-zinc-300 hover:text-white"
                  title="Reset rest timer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div>
              <h4 className="text-xs uppercase tracking-wider text-zinc-400 font-semibold mb-2">
                Form &amp; Execution Steps
              </h4>
              <ol className="space-y-2">
                {(selectedExercise.instructions || []).map((step, i) => (
                  <li key={i} className="flex gap-2.5 text-xs text-zinc-200">
                    <span className="w-5 h-5 rounded-full bg-[#D6FF80]/15 text-[#D6FF80] font-bold flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </Modal>

      {/* Quick Log Workout Modal */}
      <Modal
        isOpen={quickOpen}
        onClose={() => setQuickOpen(false)}
        title="Log Completed Workout"
        subtitle="Record a custom training session into your history"
      >
        <form onSubmit={handleQuickLog} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Session Title</label>
            <input
              type="text"
              required
              value={quickForm.title}
              onChange={(e) => setQuickForm((f) => ({ ...f, title: e.target.value }))}
              className="fv-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Category</label>
              <select
                value={quickForm.category}
                onChange={(e) => setQuickForm((f) => ({ ...f, category: e.target.value }))}
                className="fv-input"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Duration (min)</label>
              <input
                type="number"
                required
                min={5}
                value={quickForm.durationMinutes}
                onChange={(e) => setQuickForm((f) => ({ ...f, durationMinutes: e.target.value }))}
                className="fv-input"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Calories</label>
              <input
                type="number"
                required
                value={quickForm.caloriesBurned}
                onChange={(e) => setQuickForm((f) => ({ ...f, caloriesBurned: e.target.value }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Steps</label>
              <input
                type="number"
                value={quickForm.steps}
                onChange={(e) => setQuickForm((f) => ({ ...f, steps: e.target.value }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">
                Heart Rate (opt)
              </label>
              <input
                type="number"
                placeholder="BPM"
                value={quickForm.heartRate}
                onChange={(e) => setQuickForm((f) => ({ ...f, heartRate: e.target.value }))}
                className="fv-input"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Notes</label>
            <input
              type="text"
              placeholder="How did the session feel?"
              value={quickForm.notes}
              onChange={(e) => setQuickForm((f) => ({ ...f, notes: e.target.value }))}
              className="fv-input"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setQuickOpen(false)} className="fv-btn-ghost">
              Cancel
            </button>
            <button type="submit" className="fv-btn-primary">
              Save Session
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Completed Workout Modal */}
      <Modal
        isOpen={Boolean(editingLog)}
        onClose={() => setEditingLog(null)}
        title="Edit Completed Workout"
        subtitle="Update session duration, calories, steps, heart rate or notes"
      >
        <form onSubmit={handleUpdateLog} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Session Title</label>
            <input
              type="text"
              required
              value={editLogForm.title}
              onChange={(e) => setEditLogForm((f) => ({ ...f, title: e.target.value }))}
              className="fv-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Category</label>
              <select
                value={editLogForm.category}
                onChange={(e) => setEditLogForm((f) => ({ ...f, category: e.target.value }))}
                className="fv-input"
              >
                {[...CATEGORIES.filter((c) => c !== 'All'), 'Mixed'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Duration (min)</label>
              <input
                type="number"
                required
                min={1}
                value={editLogForm.durationMinutes}
                onChange={(e) => setEditLogForm((f) => ({ ...f, durationMinutes: e.target.value }))}
                className="fv-input"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Calories</label>
              <input
                type="number"
                required
                min={0}
                value={editLogForm.caloriesBurned}
                onChange={(e) => setEditLogForm((f) => ({ ...f, caloriesBurned: e.target.value }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Steps</label>
              <input
                type="number"
                min={0}
                value={editLogForm.steps}
                onChange={(e) => setEditLogForm((f) => ({ ...f, steps: e.target.value }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Heart Rate (opt)</label>
              <input
                type="number"
                placeholder="BPM"
                value={editLogForm.heartRate}
                onChange={(e) => setEditLogForm((f) => ({ ...f, heartRate: e.target.value }))}
                className="fv-input"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Notes</label>
            <input
              type="text"
              value={editLogForm.notes}
              onChange={(e) => setEditLogForm((f) => ({ ...f, notes: e.target.value }))}
              className="fv-input"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setEditingLog(null)} className="fv-btn-ghost">
              Cancel
            </button>
            <button type="submit" className="fv-btn-primary">
              Save Changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
