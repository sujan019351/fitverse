import { useState, useEffect, useCallback } from 'react';
import { Droplets, Plus, Flame, Zap, Scale, Activity } from 'lucide-react';
import api from '../api/axios';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorAlert from '../components/common/ErrorAlert';
import ActivityOverviewCard from '../components/dashboard/ActivityOverviewCard';
import FitnessOverviewCard from '../components/dashboard/FitnessOverviewCard';
import FitnessGoalsCard from '../components/dashboard/FitnessGoalsCard';
import RecommendedWorkoutsCard from '../components/dashboard/RecommendedWorkoutsCard';
import FitnessStatisticsCard from '../components/dashboard/FitnessStatisticsCard';
import ProgressTrackerCard from '../components/dashboard/ProgressTrackerCard';
import RecommendedFoodCard from '../components/dashboard/RecommendedFoodCard';
import SmartRecommendationsCard from '../components/dashboard/SmartRecommendationsCard';
import AnimatedCounter from '../components/common/AnimatedCounter';

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addingWater, setAddingWater] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      setError('');
      const { data } = await api.get('/dashboard');
      setDashboard(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleAddWater = async (amountMl) => {
    setAddingWater(true);
    try {
      await api.post('/water', { amountMl });
      await fetchDashboard();
    } finally {
      setAddingWater(false);
    }
  };

  if (loading) return <LoadingSpinner label="Syncing your MongoDB fitness insights..." />;

  const summary = dashboard?.userSummary;
  const water = dashboard?.waterIntake || { amountMl: 0, targetMl: 3000 };
  const waterPct = Math.min(100, Math.round((water.amountMl / Math.max(water.targetMl, 1)) * 100));

  return (
    <div className="space-y-6 animate-fade-up">
      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {/* Top Quick KPI + Hydration Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="fv-card-hover fv-card-3d p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-zinc-400">BMR (Mifflin-St Jeor)</p>
            <p className="text-2xl font-extrabold text-white mt-0.5">
              {summary?.bmr ? <AnimatedCounter value={summary.bmr} /> : '--'}{' '}
              <span className="text-xs font-medium text-zinc-400">kcal</span>
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#D6FF80]/15 flex items-center justify-center">
            <Flame className="w-5 h-5 text-[#D6FF80]" />
          </div>
        </div>

        <div className="fv-card-hover fv-card-3d p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-zinc-400">Body Mass Index</p>
            <p className="text-2xl font-extrabold text-white mt-0.5">
              {summary?.bmi ? <AnimatedCounter value={summary.bmi} decimals={1} /> : '--'}{' '}
              <span className="text-xs font-semibold text-[#36E6B5]">
                {summary?.bmiCategory || ''}
              </span>
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#36E6B5]/15 flex items-center justify-center">
            <Scale className="w-5 h-5 text-[#36E6B5]" />
          </div>
        </div>

        <div className="fv-card-hover fv-card-3d p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-zinc-400">Active Focus</p>
            <p className="text-base font-bold text-white mt-1 truncate">
              {summary?.fitnessGoal || 'General Fitness'}
            </p>
            <p className="text-[11px] text-zinc-400 capitalize">
              Level: {summary?.fitnessExperience || 'beginner'}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-400/15 flex items-center justify-center">
            <Zap className="w-5 h-5 text-amber-300" />
          </div>
        </div>

        {/* Hydration Quick Card */}
        <div className="fv-card-hover fv-card-3d p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-zinc-400 flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5 text-[#36E6B5]" /> Daily Hydration
              </p>
              <p className="text-base font-bold text-white mt-0.5">
                {(water.amountMl / 1000).toFixed(2)}L{' '}
                <span className="text-xs font-normal text-zinc-400">
                  / {(water.targetMl / 1000).toFixed(1)}L
                </span>
              </p>
            </div>
            <button
              type="button"
              disabled={addingWater}
              onClick={() => handleAddWater(250)}
              className="px-2.5 py-1.5 rounded-xl bg-[#36E6B5] text-[#050505] text-xs font-bold inline-flex items-center gap-1 hover:bg-[#5df0d5] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> 250ml
            </button>
          </div>
          <div className="h-1.5 rounded-full bg-white/[0.07] mt-2.5 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#36E6B5] transition-all duration-500"
              style={{ width: `${waterPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Row 1: Activity Overview (7 cols) + Fitness Overview (5 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7">
          <ActivityOverviewCard data={dashboard?.activityOverview} />
        </div>
        <div className="xl:col-span-5">
          <FitnessOverviewCard data={dashboard?.fitnessOverview} />
        </div>
      </div>

      {/* Row 2: Fitness Goals (4 cols) + Recommended Workouts (8 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-4">
          <FitnessGoalsCard goals={dashboard?.fitnessGoals} />
        </div>
        <div className="xl:col-span-8">
          <RecommendedWorkoutsCard data={dashboard?.recommendedWorkouts} />
        </div>
      </div>

      {/* Row 3: Fitness Statistics (6 cols) + Progress Tracker (6 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-6">
          <FitnessStatisticsCard
            data={dashboard?.fitnessStatistics}
            currentWeight={summary?.currentWeight}
            onUpdated={fetchDashboard}
          />
        </div>
        <div className="xl:col-span-6">
          <ProgressTrackerCard data={dashboard?.progressTracker} />
        </div>
      </div>

      {/* Row 4: Recommended Food (Full Width) */}
      <div>
        <RecommendedFoodCard
          data={dashboard?.recommendedFood}
          onFoodLogged={fetchDashboard}
        />
      </div>

      {/* Row 5: Smart Coach Recommendations */}
      <div>
        <SmartRecommendationsCard data={dashboard?.smartRecommendations} />
      </div>

      <div className="flex items-center justify-center gap-2 text-[11px] text-zinc-600 pb-2">
        <Activity className="w-3.5 h-3.5 text-[#D6FF80]" />
        <span>All metrics dynamically computed from your MongoDB logs</span>
      </div>
    </div>
  );
}
