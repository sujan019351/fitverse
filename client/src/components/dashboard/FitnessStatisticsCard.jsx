import { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Footprints, HeartPulse, Timer, Plus } from 'lucide-react';
import { Card, CardHeader } from '../common/Card';
import Modal from '../common/Modal';
import api from '../../api/axios';

export default function FitnessStatisticsCard({ data, currentWeight, onUpdated }) {
  const [view, setView] = useState('steps');
  const [hrModalOpen, setHrModalOpen] = useState(false);
  const [heartRateInput, setHeartRateInput] = useState(data?.latestHeartRate || 72);
  const [stepsInput, setStepsInput] = useState(8500);
  const [saving, setSaving] = useState(false);

  const weeklySeries = data?.weeklySeries || [];

  const handleSaveVitals = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/progress', {
        weight: currentWeight || 74,
        heartRate: heartRateInput ? Number(heartRateInput) : undefined,
        steps: stepsInput ? Number(stepsInput) : undefined,
        notes: 'Manual vitals check-in',
      });
      setHrModalOpen(false);
      onUpdated?.();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card hover className="flex flex-col justify-between">
      <CardHeader
        title="Fitness Statistics"
        subtitle="7-day activity, steps & manual heart rate"
        action={
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-[#0B0C0E] border border-white/[0.08] rounded-xl p-1 text-xs">
              <button
                type="button"
                onClick={() => setView('steps')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  view === 'steps'
                    ? 'bg-[#36E6B5] text-[#050505]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Steps
              </button>
              <button
                type="button"
                onClick={() => setView('activeMinutes')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  view === 'activeMinutes'
                    ? 'bg-[#D6FF80] text-[#050505]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Activity
              </button>
            </div>
          </div>
        }
      />

      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="rounded-2xl bg-[#0B0C0E] border border-white/[0.06] p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            <Footprints className="w-3.5 h-3.5 text-[#36E6B5]" />
            7d Steps
          </div>
          <p className="text-lg font-bold text-white mt-1">
            {(data?.totalWeeklySteps ?? 0).toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl bg-[#0B0C0E] border border-white/[0.06] p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            <Timer className="w-3.5 h-3.5 text-[#D6FF80]" />
            7d Active
          </div>
          <p className="text-lg font-bold text-white mt-1">
            {data?.totalWeeklyMinutes ?? 0} <span className="text-xs text-zinc-400">min</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setHrModalOpen(true)}
          className="rounded-2xl bg-[#0B0C0E] border border-white/[0.06] hover:border-rose-400/40 p-3 text-left transition-all group"
        >
          <div className="flex items-center justify-between text-[11px] text-zinc-400">
            <span className="flex items-center gap-1">
              <HeartPulse className="w-3.5 h-3.5 text-rose-400" />
              Heart Rate
            </span>
            <Plus className="w-3 h-3 text-zinc-500 group-hover:text-white" />
          </div>
          <p className="text-lg font-bold text-white mt-1">
            {data?.latestHeartRate ? `${data.latestHeartRate}` : '--'}{' '}
            <span className="text-xs text-zinc-400">bpm</span>
          </p>
        </button>
      </div>

      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={weeklySeries} margin={{ top: 5, right: 5, left: -24, bottom: 0 }}>
            <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="day"
              tick={{ fill: '#71717A', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis tick={{ fill: '#71717A', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip
              cursor={{ fill: 'rgba(255,255,255,0.03)' }}
              contentStyle={{
                backgroundColor: '#141519',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '14px',
                fontSize: '12px',
                color: '#fff',
              }}
            />
            <Bar
              dataKey={view}
              fill={view === 'steps' ? '#36E6B5' : '#D6FF80'}
              radius={[8, 8, 2, 2]}
              barSize={24}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <Modal
        isOpen={hrModalOpen}
        onClose={() => setHrModalOpen(false)}
        title="Log Daily Vitals"
        subtitle="Optionally record your resting/workout heart rate and daily steps"
      >
        <form onSubmit={handleSaveVitals} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Heart Rate (BPM)
            </label>
            <input
              type="number"
              min={35}
              max={220}
              value={heartRateInput}
              onChange={(e) => setHeartRateInput(e.target.value)}
              className="fv-input"
              placeholder="e.g. 72"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Today&apos;s Steps
            </label>
            <input
              type="number"
              min={0}
              max={100000}
              value={stepsInput}
              onChange={(e) => setStepsInput(e.target.value)}
              className="fv-input"
              placeholder="e.g. 8500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setHrModalOpen(false)} className="fv-btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="fv-btn-primary">
              {saving ? 'Saving...' : 'Save Vitals'}
            </button>
          </div>
        </form>
      </Modal>
    </Card>
  );
}
