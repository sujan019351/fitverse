import { useNavigate } from 'react-router-dom';
import { Dumbbell, Play, Clock, Flame, ArrowUpRight } from 'lucide-react';
import { Card, CardHeader } from '../common/Card';
import StatBadge from '../common/StatBadge';

export default function RecommendedWorkoutsCard({ data }) {
  const navigate = useNavigate();
  const plans = data?.plans || [];
  const exercises = data?.exercises || [];

  return (
    <Card hover>
      <CardHeader
        title="Recommended Workouts"
        subtitle="Tailored plans & exercises for your level"
        action={
          <button
            type="button"
            onClick={() => navigate('/workouts')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#D6FF80] hover:underline"
          >
            All Workouts <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        }
      />

      {/* Workout Plans */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-5">
        {plans.slice(0, 2).map((plan, idx) => (
          <div
            key={plan._id}
            className="group rounded-2xl bg-[#0B0C0E] border border-white/[0.06] overflow-hidden hover:border-[#D6FF80]/40 transition-all flex flex-col justify-between p-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <StatBadge
                  label={plan.level}
                  variant={idx === 0 ? 'lime' : 'teal'}
                />
                <span className="text-[11px] text-zinc-400">{plan.daysPerWeek} days/wk</span>
              </div>
              <h4 className="text-sm font-bold text-white group-hover:text-[#D6FF80] transition-colors">
                {plan.title}
              </h4>
              <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{plan.description}</p>
            </div>

            <div className="flex items-center justify-between pt-3 mt-3 border-t border-white/[0.06]">
              <div className="flex items-center gap-3 text-[11px] text-zinc-400">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#36E6B5]" />
                  {plan.durationMinutes}m
                </span>
                <span className="flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-[#D6FF80]" />
                  {plan.estimatedCalories} kcal
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/workouts?startPlan=${plan._id}`)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#D6FF80] text-[#050505] text-xs font-bold hover:bg-[#e4ffa7] transition-colors"
              >
                <Play className="w-3 h-3 fill-[#050505]" /> Start
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Exercise Suggestions */}
      <div>
        <p className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold mb-2.5">
          Suggested Movements
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {exercises.slice(0, 4).map((ex) => (
            <button
              key={ex._id}
              type="button"
              onClick={() => navigate(`/workouts?search=${encodeURIComponent(ex.name)}`)}
              className="flex items-center justify-between p-2.5 rounded-xl bg-[#0B0C0E] border border-white/[0.05] hover:border-white/15 text-left transition-all"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-white/[0.05] flex items-center justify-center shrink-0">
                  <Dumbbell className="w-4 h-4 text-[#36E6B5]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{ex.name}</p>
                  <p className="text-[10px] text-zinc-400">
                    {ex.category} • {ex.defaultSets}x{ex.defaultReps}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </Card>
  );
}
