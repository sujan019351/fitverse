import { useState, useEffect, useCallback } from 'react';
import { Target, Plus, Trash2, CheckCircle2, PauseCircle, PlayCircle } from 'lucide-react';
import api from '../api/axios';
import { Card } from '../components/common/Card';
import StatBadge from '../components/common/StatBadge';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorAlert from '../components/common/ErrorAlert';

const GOAL_CATEGORIES = [
  'Lean Body / Body Recomposition',
  'Muscle Building',
  'Fat Loss',
  'Weight Gain',
  'General Fitness',
];

export default function FitnessGoalsPage() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'Muscle Building',
    metric: 'Body Weight',
    currentValue: 74,
    targetValue: 70,
    unit: 'kg',
    deadline: '',
  });

  const loadGoals = useCallback(async () => {
    try {
      setError('');
      const { data } = await api.get('/goals');
      setGoals(data.goals || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load fitness goals.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGoals();
  }, [loadGoals]);

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    try {
      await api.post('/goals', form);
      setModalOpen(false);
      setForm({
        title: '',
        category: 'Muscle Building',
        metric: 'Body Weight',
        currentValue: 74,
        targetValue: 70,
        unit: 'kg',
        deadline: '',
      });
      await loadGoals();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create goal.');
    }
  };

  const handleUpdateGoal = async (goal, updates) => {
    try {
      await api.put(`/goals/${goal._id}`, updates);
      await loadGoals();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update goal.');
    }
  };

  const handleDeleteGoal = async (id) => {
    try {
      await api.delete(`/goals/${id}`);
      setGoals((prev) => prev.filter((g) => g._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete goal.');
    }
  };

  if (loading) return <LoadingSpinner label="Loading your fitness targets..." />;

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Fitness Goals</h2>
          <p className="text-xs text-zinc-400 mt-1">
            Set measurable muscle building, weight loss, endurance &amp; nutrition milestones
          </p>
        </div>

        <button type="button" onClick={() => setModalOpen(true)} className="fv-btn-primary">
          <Plus className="w-4 h-4" /> New Goal
        </button>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {goals.length === 0 ? (
        <Card className="text-center py-14">
          <Target className="w-10 h-10 text-[#D6FF80] mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">No active fitness goals</h3>
          <p className="text-xs text-zinc-400 mt-1 mb-4">
            Create your first target to track progress on your FitVerse dashboard.
          </p>
          <button type="button" onClick={() => setModalOpen(true)} className="fv-btn-primary">
            Create Goal
          </button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {goals.map((goal, idx) => {
            const pct =
              goal.status === 'completed'
                ? 100
                : Math.min(100, Math.round((goal.currentValue / Math.max(goal.targetValue, 1)) * 100));
            const accent = idx % 2 === 0 ? '#D6FF80' : '#36E6B5';

            return (
              <Card key={goal._id} hover className="flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <StatBadge label={goal.category} variant={idx % 2 === 0 ? 'lime' : 'teal'} />
                    <StatBadge
                      label={goal.status}
                      variant={
                        goal.status === 'completed'
                          ? 'lime'
                          : goal.status === 'paused'
                          ? 'amber'
                          : 'muted'
                      }
                    />
                  </div>

                  <h3 className="text-lg font-bold text-white">{goal.title}</h3>
                  <p className="text-xs text-zinc-400 mt-0.5">{goal.metric}</p>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-zinc-400">
                        <strong className="text-white text-sm">{goal.currentValue}</strong> /{' '}
                        {goal.targetValue} {goal.unit}
                      </span>
                      <span style={{ color: accent }} className="font-bold">
                        {pct}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white/[0.07] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: accent }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-white/[0.06] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateGoal(goal, {
                          currentValue: Number((goal.currentValue + 1).toFixed(1)),
                        })
                      }
                      className="px-2.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-[#D6FF80] hover:text-[#050505] text-xs font-semibold transition-all"
                    >
                      +1 {goal.unit}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateGoal(goal, {
                          status: goal.status === 'completed' ? 'active' : 'completed',
                        })
                      }
                      className="p-1.5 rounded-xl bg-white/[0.05] text-zinc-300 hover:text-[#D6FF80]"
                      title="Toggle completed"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateGoal(goal, {
                          status: goal.status === 'paused' ? 'active' : 'paused',
                        })
                      }
                      className="p-1.5 rounded-xl bg-white/[0.05] text-zinc-300 hover:text-amber-300"
                      title={goal.status === 'paused' ? 'Resume' : 'Pause'}
                    >
                      {goal.status === 'paused' ? (
                        <PlayCircle className="w-4 h-4" />
                      ) : (
                        <PauseCircle className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteGoal(goal._id)}
                    className="p-1.5 rounded-xl text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Fitness Goal"
        subtitle="Define a clear milestone for workouts, weight, or nutrition"
      >
        <form onSubmit={handleCreateGoal} className="space-y-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Goal Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Complete 16 workouts this month"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="fv-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className="fv-input"
              >
                {GOAL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Metric Name</label>
              <input
                type="text"
                value={form.metric}
                onChange={(e) => setForm((f) => ({ ...f, metric: e.target.value }))}
                className="fv-input"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Current</label>
              <input
                type="number"
                step="0.1"
                required
                value={form.currentValue}
                onChange={(e) => setForm((f) => ({ ...f, currentValue: Number(e.target.value) }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Target</label>
              <input
                type="number"
                step="0.1"
                required
                value={form.targetValue}
                onChange={(e) => setForm((f) => ({ ...f, targetValue: Number(e.target.value) }))}
                className="fv-input"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Unit</label>
              <input
                type="text"
                value={form.unit}
                onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}
                className="fv-input"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="fv-btn-ghost">
              Cancel
            </button>
            <button type="submit" className="fv-btn-primary">
              Create Goal
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
