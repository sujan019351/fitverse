import { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Activity, Flame, Clock } from 'lucide-react';
import { Card, CardHeader } from '../common/Card';

export default function ActivityOverviewCard({ data }) {
  const [metric, setMetric] = useState('minutes');
  const series = data?.series || [];

  return (
    <Card hover className="flex flex-col justify-between">
      <CardHeader
        title="Activity Overview"
        subtitle="Monthly workout consistency & output"
        action={
          <div className="flex items-center bg-[#0B0C0E] border border-white/[0.08] rounded-xl p-1 text-xs">
            <button
              type="button"
              onClick={() => setMetric('minutes')}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                metric === 'minutes'
                  ? 'bg-[#D6FF80] text-[#050505]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Minutes
            </button>
            <button
              type="button"
              onClick={() => setMetric('calories')}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                metric === 'calories'
                  ? 'bg-[#36E6B5] text-[#050505]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Calories
            </button>
          </div>
        }
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="rounded-2xl bg-[#0B0C0E] border border-white/[0.06] p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            <Activity className="w-3.5 h-3.5 text-[#D6FF80]" />
            Sessions
          </div>
          <p className="text-lg md:text-xl font-bold text-white mt-1">
            {data?.totalWorkoutsMonth ?? 0}
          </p>
        </div>
        <div className="rounded-2xl bg-[#0B0C0E] border border-white/[0.06] p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            <Clock className="w-3.5 h-3.5 text-[#36E6B5]" />
            Active Time
          </div>
          <p className="text-lg md:text-xl font-bold text-white mt-1">
            {data?.totalMinutesMonth ?? 0} <span className="text-xs text-zinc-400">min</span>
          </p>
        </div>
        <div className="rounded-2xl bg-[#0B0C0E] border border-white/[0.06] p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            <Flame className="w-3.5 h-3.5 text-amber-300" />
            Burned
          </div>
          <p className="text-lg md:text-xl font-bold text-white mt-1">
            {data?.totalCaloriesMonth ?? 0} <span className="text-xs text-zinc-400">kcal</span>
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={series} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id="activityGrad" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor={metric === 'minutes' ? '#D6FF80' : '#36E6B5'}
                  stopOpacity={0.45}
                />
                <stop
                  offset="95%"
                  stopColor={metric === 'minutes' ? '#D6FF80' : '#36E6B5'}
                  stopOpacity={0.0}
                />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: '#71717A', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              interval={4}
            />
            <YAxis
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
            <Area
              type="monotone"
              dataKey={metric}
              stroke={metric === 'minutes' ? '#D6FF80' : '#36E6B5'}
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#activityGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
