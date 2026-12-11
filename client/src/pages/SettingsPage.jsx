import { useState } from 'react';
import { Bell, Lock, CheckCircle2, Sliders } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader } from '../components/common/Card';
import ErrorAlert from '../components/common/ErrorAlert';

export default function SettingsPage() {
  const { user, updateUserLocal } = useAuth();
  const [notifications, setNotifications] = useState(
    user?.notifications || {
      workoutReminders: true,
      mealReminders: true,
      hydrationReminders: true,
    }
  );
  const [units, setUnits] = useState(user?.units || 'metric');
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setStatusMsg('');
    try {
      const { data } = await api.put('/users/settings', { notifications, units });
      updateUserLocal(data.user);
      setStatusMsg('Notification & display preferences saved.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setStatusMsg('');
    try {
      await api.put('/users/password', passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      setStatusMsg('Password updated securely.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not change password.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up max-w-4xl">
      <div>
        <h2 className="text-2xl font-extrabold text-white">Settings</h2>
        <p className="text-xs text-zinc-400 mt-1">
          Manage reminders, measurement units &amp; account security
        </p>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {statusMsg && (
        <div className="flex items-center gap-2 rounded-2xl bg-[#36E6B5]/15 border border-[#36E6B5]/35 px-4 py-3 text-sm text-[#36E6B5]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <form onSubmit={handleSavePreferences}>
          <Card className="h-full flex flex-col justify-between">
            <div>
              <CardHeader
                title="Preferences & Alerts"
                subtitle="Customize your daily nudges"
                badge={<Bell className="w-4 h-4 text-[#D6FF80]" />}
              />

              <div className="space-y-3 mb-5">
                {[
                  { key: 'workoutReminders', label: 'Workout Session Reminders' },
                  { key: 'mealReminders', label: 'Meal & Macro Logging Alerts' },
                  { key: 'hydrationReminders', label: 'Hydration Check-ins' },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] cursor-pointer"
                  >
                    <span className="text-xs font-medium text-zinc-200">{item.label}</span>
                    <input
                      type="checkbox"
                      checked={Boolean(notifications[item.key])}
                      onChange={(e) =>
                        setNotifications((prev) => ({
                          ...prev,
                          [item.key]: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 accent-[#D6FF80]"
                    />
                  </label>
                ))}
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1.5 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-[#36E6B5]" /> Measurement System
                </label>
                <select
                  value={units}
                  onChange={(e) => setUnits(e.target.value)}
                  className="fv-input"
                >
                  <option value="metric">Metric (kg, cm, ml)</option>
                  <option value="imperial">Imperial (lbs, in, oz)</option>
                </select>
              </div>
            </div>

            <button type="submit" disabled={saving} className="fv-btn-primary w-full mt-6">
              Save Preferences
            </button>
          </Card>
        </form>

        <form onSubmit={handleChangePassword}>
          <Card className="h-full flex flex-col justify-between">
            <div>
              <CardHeader
                title="Account Security"
                subtitle="Update your password"
                badge={<Lock className="w-4 h-4 text-[#36E6B5]" />}
              />
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Current Password</label>
                  <input
                    type="password"
                    required
                    value={passwords.currentPassword}
                    onChange={(e) =>
                      setPasswords((p) => ({ ...p, currentPassword: e.target.value }))
                    }
                    className="fv-input"
                    placeholder="••••••••"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">New Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={passwords.newPassword}
                    onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))}
                    className="fv-input"
                    placeholder="Minimum 6 characters"
                  />
                </div>
              </div>
            </div>

            <button type="submit" disabled={saving} className="fv-btn-teal w-full mt-6">
              Update Password
            </button>
          </Card>
        </form>
      </div>
    </div>
  );
}
