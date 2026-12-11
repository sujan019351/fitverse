import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Dumbbell,
  Utensils,
  Search,
  Sparkles,
  Activity,
  TrendingUp,
  Target,
  User,
  Settings,
  LogOut,
  ShieldCheck,
  Zap,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Food Explorer', to: '/foods', icon: Search },
  { label: 'Diet Planner', to: '/diet-planner', icon: Sparkles },
  { label: 'Meal Tracker', to: '/nutrition', icon: Utensils },
  { label: 'Workouts', to: '/workouts', icon: Dumbbell },
  { label: 'Body Analysis', to: '/body-analysis', icon: Activity },
  { label: 'Progress', to: '/progress', icon: TrendingUp },
  { label: 'Fitness Goals', to: '/goals', icon: Target },
  { label: 'Profile', to: '/profile', icon: User },
  { label: 'Settings', to: '/settings', icon: Settings },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0A0B0D] border-r border-white/[0.07] px-4 py-6">
      {/* Brand */}
      <div className="flex items-center justify-between px-2 mb-8">
        <NavLink to="/dashboard" className="flex items-center gap-3 group" onClick={onClose}>
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#D6FF80] to-[#36E6B5] flex items-center justify-center shadow-[0_0_22px_rgba(214,255,128,0.28)]">
            <Zap className="w-5 h-5 text-[#050505] fill-[#050505]" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-white">
              Fit<span className="text-[#D6FF80]">Verse</span>
            </span>
            <p className="text-[10px] uppercase tracking-[0.18em] text-zinc-500 font-semibold">
              Smart Fitness
            </p>
          </div>
        </NavLink>
        {mobileOpen && (
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-2 rounded-xl bg-white/[0.05] text-zinc-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto pr-1">
        <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
          Menu
        </p>
        {navItems.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? 'bg-[#D6FF80] text-[#050505] font-semibold shadow-[0_0_24px_rgba(214,255,128,0.22)]'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={`w-[18px] h-[18px] transition-transform duration-200 group-hover:scale-105 ${
                    isActive ? 'text-[#050505]' : 'text-zinc-400 group-hover:text-[#36E6B5]'
                  }`}
                />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}

        {user?.role === 'admin' && (
          <div className="pt-4 mt-4 border-t border-white/[0.06]">
            <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
              Admin
            </p>
            <NavLink
              to="/admin"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-[#36E6B5] text-[#050505] font-semibold shadow-[0_0_24px_rgba(54,230,181,0.24)]'
                    : 'text-zinc-300 hover:text-white hover:bg-white/[0.05]'
                }`
              }
            >
              <ShieldCheck className="w-[18px] h-[18px]" />
              <span>Admin Panel</span>
            </NavLink>
          </div>
        )}
      </nav>

      {/* Bottom Goal Pill & Logout */}
      <div className="pt-4 mt-4 border-t border-white/[0.07] space-y-3">
        {user && (
          <div className="rounded-2xl bg-[#121316] border border-white/[0.06] p-3.5">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-zinc-400">Active Focus</span>
              <span className="text-[#36E6B5] font-semibold">{user.dailyCalorieTarget} kcal</span>
            </div>
            <p className="text-xs font-semibold text-white truncate">{user.fitnessGoal}</p>
          </div>
        )}

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl text-sm font-medium text-zinc-400 hover:text-rose-300 hover:bg-rose-500/10 transition-all"
        >
          <LogOut className="w-[18px] h-[18px]" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 z-30">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
          <aside className="relative w-72 max-w-[82vw] h-full z-10">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
}
