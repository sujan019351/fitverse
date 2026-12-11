import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowUpRight, AlertCircle, CheckCircle2, Dumbbell, Utensils, TrendingUp } from 'lucide-react';
import { Card, CardHeader } from '../common/Card';
import StatBadge from '../common/StatBadge';

export default function SmartRecommendationsCard({ data }) {
  const navigate = useNavigate();
  const improvements = data?.improvements || [];
  const underTrained = data?.workouts?.underTrainedMuscles || [];
  const summary = data?.activitySummary || {};

  if (improvements.length === 0 && underTrained.length === 0) {
    return null;
  }

  return (
    <Card hover>
      <CardHeader
        title="Smart Coach Recommendations"
        subtitle="Personalized improvements, nutrition tweaks & muscle balance from your 14-day history"
        badge={<Sparkles className="w-4 h-4 text-[#D6FF80]" />}
        action={
          <div className="flex items-center gap-2 text-[11px]">
            <StatBadge
              label={`${summary.workoutsLast7Days ?? 0}/${summary.targetDaysPerWeek ?? 4} wk sessions`}
              variant="teal"
            />
            {summary.avgDailyProtein > 0 && (
              <StatBadge label={`Avg ${summary.avgDailyProtein}g protein`} variant="lime" />
            )}
          </div>
        }
      />

      {underTrained.length > 0 && (
        <div className="mb-4 p-3 rounded-2xl bg-[#0B0C0E] border border-[#36E6B5]/25 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-zinc-300">
            <Dumbbell className="w-4 h-4 text-[#36E6B5]" />
            <span>
              Under-trained this week:{' '}
              <strong className="text-white">{underTrained.join(', ')}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/workouts')}
            className="text-xs font-bold text-[#D6FF80] hover:underline inline-flex items-center gap-1"
          >
            Build Targeted Split <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {improvements.map((item) => {
          const isPositive = item.priority === 'positive';
          const isHigh = item.priority === 'high';
          const Icon =
            item.type === 'workout'
              ? Dumbbell
              : item.type === 'nutrition'
              ? Utensils
              : TrendingUp;

          return (
            <div
              key={item.id}
              className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 transition-all ${
                isPositive
                  ? 'bg-[#36E6B5]/5 border-[#36E6B5]/25'
                  : isHigh
                  ? 'bg-[#D6FF80]/5 border-[#D6FF80]/30'
                  : 'bg-[#0B0C0E] border-white/[0.07]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-xl bg-white/[0.06]">
                      <Icon
                        className={`w-3.5 h-3.5 ${
                          isPositive ? 'text-[#36E6B5]' : 'text-[#D6FF80]'
                        }`}
                      />
                    </div>
                    <span className="text-xs font-bold text-white">{item.title}</span>
                  </div>
                  {isPositive ? (
                    <CheckCircle2 className="w-4 h-4 text-[#36E6B5] shrink-0" />
                  ) : (
                    <AlertCircle
                      className={`w-4 h-4 shrink-0 ${
                        isHigh ? 'text-[#D6FF80]' : 'text-zinc-400'
                      }`}
                    />
                  )}
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">{item.description}</p>
              </div>

              <button
                type="button"
                onClick={() => navigate(item.actionTo || '/dashboard')}
                className="self-start inline-flex items-center gap-1 text-[11px] font-bold text-[#D6FF80] hover:underline"
              >
                {item.actionLabel} <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
