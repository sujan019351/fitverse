import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Zap, Mail, Lock, ArrowRight, Sparkles, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ErrorAlert from '../components/common/ErrorAlert';
import Athletic3DCanvas from '../components/three/Athletic3DCanvas';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password);
      if (!user.onboardingCompleted) {
        navigate('/onboarding');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in. Check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center p-4 relative overflow-hidden fv-athletic-grid">
      <div className="absolute inset-0 opacity-65 pointer-events-none">
        <Athletic3DCanvas mode="hero" />
      </div>
      {/* Subtle Ambient Glows */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-[#D6FF80]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-[#36E6B5]/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md bg-[#121316]/90 backdrop-blur-xl border border-white/[0.1] rounded-3xl p-7 md:p-9 shadow-2xl relative z-10 animate-fade-up">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-[#D6FF80] mb-5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to 3D Showcase
        </Link>
        <div className="flex items-center gap-3 mb-7">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#D6FF80] to-[#36E6B5] flex items-center justify-center shadow-[0_0_24px_rgba(214,255,128,0.3)]">
            <Zap className="w-6 h-6 text-[#050505] fill-[#050505]" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Fit<span className="text-[#D6FF80]">Verse</span>
            </h1>
            <p className="text-xs text-zinc-400">Smart Fitness &amp; Nutrition Platform</p>
          </div>
        </div>

        <h2 className="text-xl font-bold text-white mb-1">Welcome back</h2>
        <p className="text-sm text-zinc-400 mb-6">
          Sign in to access your personalized workouts, Indian nutrition logs, and live metrics.
        </p>

        <ErrorAlert message={error} onDismiss={() => setError('')} className="mb-5" />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@fitverse.io"
                className="fv-input pl-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="fv-input pl-10"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="fv-btn-primary w-full py-3 mt-2">
            {submitting ? 'Signing in...' : 'Sign In to Dashboard'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Demo Credentials */}
        <div className="mt-6 pt-5 border-t border-white/[0.07]">
          <p className="text-[11px] text-zinc-500 uppercase tracking-wider font-semibold mb-2.5 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#36E6B5]" />
            Quick Demo Access
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => fillDemo('demo@fitverse.io', 'Password123!')}
              className="fv-btn-ghost text-xs py-2"
            >
              Demo Athlete
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@fitverse.io', 'AdminPassword123!')}
              className="fv-btn-ghost text-xs py-2"
            >
              Admin Account
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-zinc-400 mt-6">
          New to FitVerse?{' '}
          <Link to="/register" className="text-[#D6FF80] font-semibold hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
