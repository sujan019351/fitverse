import { Link } from 'react-router-dom';
import { Target, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { Card, CardHeader } from '../common/Card';
import StatBadge from '../common/StatBadge';

export default function FitnessGoalsCard({ goals = [] }) {
  const computePercent = (goal) => {
    if (goal.status === 'completed') return 100;
    if (!goal.targetValue) return 0;
    // Handle weight-loss direction smoothly
    if (goal.unit === 'kg' && goal.currentValue > goal.targetValue) {
      const startApprox = goal.targetValue + 6;
      const done = Math.max(0, startApprox - goal.currentValue);
      const total = Math.max(1, startApprox - goal.targetValue);
      return Math.min(95, Math.round((done / total) * 100));
    }
    return Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100));
  };

  return (
    <Card hover className="flex flex-col justify-between">
      <CardHeader
        title="Fitness Goals"
        subtitle="Active muscle, weight & habit targets"
        action={
          <Link
            to="/goals"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#36E6B5] hover:underline"
          >
            Manage <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        }
      />

      {goals.length === 0 ? (
        <div className="py-10 text-center rounded-2xl bg-[#0B0C0E] border border-dashed border-white/10">
          <Target className="w-7 h-7 text-zinc-500 mx-auto mb-2" />
          <p className="text-xs text-zinc-400">No fitness goals added yet.</p>
          <Link to="/goals" className="inline-block mt-2 text-xs font-semibold text-[#D6FF80]">
            + Create your first goal
          </Link>
        </div>
      ) : (
        <div className="space-y-3.5">
          {goals.slice(0, 3).map((goal, idx) => {
            const pct = computePercent(goal);
            const accent = idx % 2 === 0 ? '#D6FF80' : '#36E6B5';
            return (
              <div
                key={goal._id}
                className="p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] hover:border-white/[0.12] transition-all"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <p className="text-sm font-semibold text-white flex items-center gap-1.5">
                      {goal.title}
                      {goal.status === 'completed' && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#D6FF80]" />
                      )}
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">{goal.metric}</p>
                  </div>
                  <StatBadge
                    label={goal.category}
                    variant={idx % 2 === 0 ? 'lime' : 'teal'}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
                  <span>
                    <strong className="text-white">{goal.currentValue}</strong> / {goal.targetValue}{' '}
                    {goal.unit}
                  </span>
                  <span style={{ color: accent }} className="font-semibold">
                    {pct}%
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, backgroundColor: accent }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
