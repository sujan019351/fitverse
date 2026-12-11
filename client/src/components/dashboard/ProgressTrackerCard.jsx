import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Scale, ArrowUpRight, TrendingDown, TrendingUp } from 'lucide-react';
import { Card, CardHeader } from '../common/Card';
import StatBadge from '../common/StatBadge';

export default function ProgressTrackerCard({ data }) {
  const [chartMode, setChartMode] = useState('weight');
  const series = data?.series || [];
  const delta = data?.weightChange ?? 0;

  return (
    <Card hover className="flex flex-col justify-between">
      <CardHeader
        title="Progress Tracker"
        subtitle="Weight changes & BMI trajectory"
        action={
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-[#0B0C0E] border border-white/[0.08] rounded-xl p-1 text-xs">
              <button
                type="button"
                onClick={() => setChartMode('weight')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  chartMode === 'weight'
                    ? 'bg-[#D6FF80] text-[#050505]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Weight
              </button>
              <button
                type="button"
                onClick={() => setChartMode('bmi')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  chartMode === 'bmi'
                    ? 'bg-[#36E6B5] text-[#050505]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                BMI
              </button>
            </div>
            <Link
              to="/progress"
              className="p-2 rounded-xl bg-white/[0.05] text-zinc-300 hover:text-white"
              title="Open Progress Page"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="p-3 rounded-2xl bg-[#0B0C0E] border border-white/[0.06]">
          <p className="text-[11px] text-zinc-400 flex items-center gap-1">
            <Scale className="w-3.5 h-3.5 text-[#D6FF80]" /> Current
          </p>
          <p className="text-lg font-bold text-white mt-1">
            {data?.currentWeight ?? '--'} <span className="text-xs text-zinc-400">kg</span>
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-[#0B0C0E] border border-white/[0.06]">
          <p className="text-[11px] text-zinc-400">Target</p>
          <p className="text-lg font-bold text-[#36E6B5] mt-1">
            {data?.targetWeight ?? '--'} <span className="text-xs text-zinc-400">kg</span>
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-[#0B0C0E] border border-white/[0.06]">
          <div className="flex items-center justify-between">
            <p className="text-[11px] text-zinc-400">BMI</p>
            <StatBadge label={data?.bmiCategory || 'Normal'} variant="teal" />
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-lg font-bold text-white">{data?.currentBmi ?? '--'}</span>
            {delta !== 0 && (
              <span
                className={`text-[11px] font-semibold inline-flex items-center ${
                  delta < 0 ? 'text-[#36E6B5]' : 'text-[#D6FF80]'
                }`}
              >
                {delta < 0 ? (
                  <TrendingDown className="w-3 h-3 mr-0.5" />
                ) : (
                  <TrendingUp className="w-3 h-3 mr-0.5" />
                )}
                {delta > 0 ? `+${delta}` : delta}kg
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={series} margin={{ top: 8, right: 12, left: -24, bottom: 0 }}>
            <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: '#71717A', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={['auto', 'auto']}
              tick={{ fill: '#71717A', fontSize: 10 }}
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
            <Line
              type="monotone"
              dataKey={chartMode}
              stroke={chartMode === 'weight' ? '#D6FF80' : '#36E6B5'}
              strokeWidth={3}
              dot={{ r: 4, fill: '#050505', strokeWidth: 2 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
