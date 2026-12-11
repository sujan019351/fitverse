import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Zap, User, Mail, Lock, ArrowRight, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ErrorAlert from '../components/common/ErrorAlert';
import Athletic3DCanvas from '../components/three/Athletic3DCanvas';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate('/onboarding');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center p-4 relative overflow-hidden fv-athletic-grid">
      <div className="absolute inset-0 opacity-65 pointer-events-none">
        <Athletic3DCanvas mode="hero" />
      </div>
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-[#D6FF80]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-[#36E6B5]/10 rounded-full blur-[120px] pointer-events-none" />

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
            <p className="text-xs text-zinc-400">Create your smart fitness profile</p>
          </div>
        </div>

        <h2 className="text-xl font-bold text-white mb-1">Start your transformation</h2>
        <p className="text-sm text-zinc-400 mb-6">
          Next, we&apos;ll calculate your BMR, BMI, and tailored Indian macro targets.
        </p>

        <ErrorAlert message={error} onDismiss={() => setError('')} className="mb-5" />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Sharma"
                className="fv-input pl-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aarav@example.com"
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
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="fv-input pl-10"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="fv-btn-primary w-full py-3 mt-2">
            {submitting ? 'Creating account...' : 'Continue to Onboarding'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-zinc-400 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-[#36E6B5] font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
