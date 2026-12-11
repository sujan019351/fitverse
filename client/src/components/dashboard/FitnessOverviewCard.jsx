import { Link } from 'react-router-dom';
import { Flame, ArrowUpRight } from 'lucide-react';
import { Card, CardHeader } from '../common/Card';

export default function FitnessOverviewCard({ data }) {
  const calories = data?.calories || { consumed: 0, target: 2200 };
  const protein = data?.protein || { consumed: 0, target: 140 };
  const carbs = data?.carbs || { consumed: 0, target: 250 };
  const fats = data?.fats || { consumed: 0, target: 70 };

  const calPct = Math.min(100, Math.round((calories.consumed / Math.max(calories.target, 1)) * 100));
  const remaining = Math.max(0, calories.target - calories.consumed);

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (calPct / 100) * circumference;

  const macros = [
    {
      label: 'Protein',
      consumed: protein.consumed,
      target: protein.target,
      color: '#D6FF80',
      track: 'bg-[#D6FF80]/15',
    },
    {
      label: 'Carbs',
      consumed: carbs.consumed,
      target: carbs.target,
      color: '#36E6B5',
      track: 'bg-[#36E6B5]/15',
    },
    {
      label: 'Fats',
      consumed: fats.consumed,
      target: fats.target,
      color: '#FBBF24',
      track: 'bg-amber-400/15',
    },
  ];

  return (
    <Card hover className="flex flex-col justify-between">
      <CardHeader
        title="Fitness Overview"
        subtitle="Today's calories & macro balance"
        action={
          <Link
            to="/nutrition"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#D6FF80] hover:underline"
          >
            Log Meal <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        }
      />

      {/* Circular Calorie Gauge */}
      <div className="flex items-center gap-6 mb-6">
        <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
          <svg className="w-32 h-32 -rotate-90" viewBox="0 0 132 132">
            <circle
              cx="66"
              cy="66"
              r={radius}
              stroke="rgba(255,255,255,0.07)"
              strokeWidth="11"
              fill="none"
            />
            <circle
              cx="66"
              cy="66"
              r={radius}
              stroke="url(#calRing)"
              strokeWidth="11"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-700"
            />
            <defs>
              <linearGradient id="calRing" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#D6FF80" />
                <stop offset="100%" stopColor="#36E6B5" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <Flame className="w-4 h-4 text-[#D6FF80] mb-0.5" />
            <span className="text-xl font-extrabold text-white">{calories.consumed}</span>
            <span className="text-[10px] text-zinc-400">/ {calories.target} kcal</span>
          </div>
        </div>

        <div className="flex-1 space-y-2.5">
          <div className="p-3 rounded-2xl bg-[#0B0C0E] border border-white/[0.06]">
            <p className="text-[11px] text-zinc-400">Remaining Today</p>
            <p className="text-lg font-bold text-[#36E6B5]">
              {remaining} <span className="text-xs font-normal text-zinc-400">kcal left</span>
            </p>
          </div>
          <div className="p-3 rounded-2xl bg-[#0B0C0E] border border-white/[0.06]">
            <p className="text-[11px] text-zinc-400">Goal Completion</p>
            <p className="text-lg font-bold text-[#D6FF80]">{calPct}%</p>
          </div>
        </div>
      </div>

      {/* Macro Bars */}
      <div className="space-y-3.5">
        {macros.map((m) => {
          const pct = Math.min(100, Math.round((m.consumed / Math.max(m.target, 1)) * 100));
          return (
            <div key={m.label}>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-zinc-300">{m.label}</span>
                <span className="text-zinc-400">
                  <strong className="text-white">{m.consumed}g</strong> / {m.target}g
                </span>
              </div>
              <div className={`h-2 rounded-full ${m.track} overflow-hidden`}>
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${pct}%`, backgroundColor: m.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
