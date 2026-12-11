import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Menu, Flame, Droplets, Dumbbell, Utensils } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

export default function Navbar({ onMenuClick }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ foods: [], exercises: [] });
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const searchRef = useRef(null);
  const notifRef = useRef(null);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults({ foods: [], exercises: [] });
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const [foodsRes, exRes] = await Promise.all([
          api.get(`/foods?search=${encodeURIComponent(trimmed)}`),
          api.get(`/workouts/exercises?search=${encodeURIComponent(trimmed)}`),
        ]);
        setResults({
          foods: (foodsRes.data.foods || []).slice(0, 3),
          exercises: (exRes.data.exercises || []).slice(0, 3),
        });
        setSearchOpen(true);
      } catch {
        // ignore transient search errors
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  const notifications = [
    {
      id: 1,
      icon: Flame,
      color: 'text-[#D6FF80]',
      title: `Daily target: ${user?.dailyCalorieTarget || 2200} kcal`,
      desc: `Stay aligned with your ${user?.fitnessGoal || 'fitness'} plan.`,
      to: '/nutrition',
    },
    {
      id: 2,
      icon: Droplets,
      color: 'text-[#36E6B5]',
      title: 'Hydration check',
      desc: `Aim for ${((user?.waterTargetMl || 3000) / 1000).toFixed(1)}L water today.`,
      to: '/progress',
    },
    {
      id: 3,
      icon: Dumbbell,
      color: 'text-amber-300',
      title: 'Ready to train?',
      desc: 'Start a recommended workout session from your plan.',
      to: '/workouts',
    },
  ];

  const initials = (user?.name || 'FV')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 bg-[#050505]/85 backdrop-blur-xl border-b border-white/[0.06] px-4 md:px-8 py-4">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Mobile Menu + Greeting */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onMenuClick}
            className="lg:hidden p-2.5 rounded-xl bg-[#121316] border border-white/[0.08] text-zinc-300 hover:text-white"
            aria-label="Open navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0">
            <h1 className="text-base md:text-xl font-bold text-white truncate">
              {greeting}, <span className="text-[#D6FF80]">{user?.name?.split(' ')[0] || 'Athlete'}</span>
            </h1>
            <p className="text-xs text-zinc-400 truncate">
              {user?.fitnessGoal || 'Smart Fitness'} • BMI {user?.bmi || '--'} • Target{' '}
              {user?.dailyCalorieTarget || '--'} kcal
            </p>
          </div>
        </div>

        {/* Right: Search, Notifications, Profile */}
        <div className="flex items-center gap-3">
          {/* Global Search */}
          <div className="relative hidden md:block w-64 lg:w-80" ref={searchRef}>
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onFocus={() => query.trim().length >= 2 && setSearchOpen(true)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Indian foods, exercises..."
              className="w-full bg-[#121316] border border-white/[0.08] rounded-2xl pl-10 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#D6FF80]/60 transition-all"
            />
            {searchOpen && (results.foods.length > 0 || results.exercises.length > 0) && (
              <div className="absolute right-0 mt-2 w-full bg-[#141519] border border-white/10 rounded-2xl shadow-2xl p-2 z-50">
                {results.exercises.length > 0 && (
                  <div className="mb-1">
                    <p className="px-2.5 py-1 text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">
                      Exercises
                    </p>
                    {results.exercises.map((ex) => (
                      <button
                        key={ex._id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          setQuery('');
                          navigate(`/workouts?search=${encodeURIComponent(ex.name)}`);
                        }}
                        className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left text-xs text-zinc-200 hover:bg-white/[0.06]"
                      >
                        <span className="flex items-center gap-2 truncate">
                          <Dumbbell className="w-3.5 h-3.5 text-[#D6FF80]" />
                          {ex.name}
                        </span>
                        <span className="text-[11px] text-zinc-400">{ex.category}</span>
                      </button>
                    ))}
                  </div>
                )}
                {results.foods.length > 0 && (
                  <div>
                    <p className="px-2.5 py-1 text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">
                      Foods
                    </p>
                    {results.foods.map((food) => (
                      <button
                        key={food._id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          setQuery('');
                          navigate(`/foods/${food._id}`);
                        }}
                        className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left text-xs text-zinc-200 hover:bg-white/[0.06]"
                      >
                        <span className="flex items-center gap-2 truncate">
                          <Utensils className="w-3.5 h-3.5 text-[#36E6B5]" />
                          {food.name}
                        </span>
                        <span className="text-[11px] text-zinc-400">{food.calories} kcal</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative p-2.5 rounded-2xl bg-[#121316] border border-white/[0.08] text-zinc-300 hover:text-white hover:border-white/20 transition-all"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#D6FF80]" />
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-[#141519] border border-white/10 rounded-2xl shadow-2xl p-3 z-50">
                <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-white/[0.07]">
                  <span className="text-xs font-semibold text-white">Smart Insights</span>
                  <span className="text-[10px] text-[#36E6B5] font-medium">Live</span>
                </div>
                <div className="space-y-1.5">
                  {notifications.map((n) => {
                    const Icon = n.icon;
                    return (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate(n.to);
                        }}
                        className="w-full flex items-start gap-3 p-2.5 rounded-xl hover:bg-white/[0.05] text-left transition-colors"
                      >
                        <div className="p-2 rounded-xl bg-white/[0.04]">
                          <Icon className={`w-4 h-4 ${n.color}`} />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-white">{n.title}</p>
                          <p className="text-[11px] text-zinc-400 mt-0.5">{n.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Profile Pill */}
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-2xl bg-[#121316] border border-white/[0.08] hover:border-[#D6FF80]/40 transition-all"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#D6FF80] to-[#36E6B5] flex items-center justify-center text-xs font-bold text-[#050505]">
              {initials}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-white leading-tight">{user?.name}</p>
              <p className="text-[10px] text-zinc-400 capitalize">{user?.role || 'Member'}</p>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
}
