import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Zap,
  ArrowRight,
  Dumbbell,
  Utensils,
  Activity,
  TrendingUp,
  Sparkles,
  History,
  ShieldCheck,
  Search,
  ChevronRight,
  Flame,
  Play,
  Target,
} from 'lucide-react';
import Athletic3DCanvas from '../components/three/Athletic3DCanvas';
import Body3DModel from '../components/three/Body3DModel';
import { Card } from '../components/common/Card';
import AnimatedCounter from '../components/common/AnimatedCounter';

const MUSCLES = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Abs'];

const MODULES = [
  {
    num: '01',
    icon: Search,
    title: 'Smart Food Explorer',
    color: '#D6FF80',
    desc: 'USDA & IFCT verified macros, dietary fibre, vitamins A–K, minerals, preparation variations & live gram scaling.',
    tag: 'Micronutrients',
  },
  {
    num: '02',
    icon: Sparkles,
    title: 'Personalized Diet Generator',
    color: '#36E6B5',
    desc: '5-meal daily plans tailored to your weight, height, age, activity level, goal & dietary preference with 1-click swaps.',
    tag: 'Dynamic Meals',
  },
  {
    num: '03',
    icon: Dumbbell,
    title: 'Advanced Workout Generator',
    color: '#D6FF80',
    desc: 'Custom weekly splits built around fitness level, target muscle groups, equipment & days/week with rest timers.',
    tag: '3D Splits',
  },
  {
    num: '04',
    icon: Activity,
    title: 'Body Analysis Lab',
    color: '#36E6B5',
    desc: 'Scientific BMI, Mifflin-St Jeor BMR, maintenance TDEE & daily calorie targets with clear step-by-step explanations.',
    tag: 'Biometrics',
  },
  {
    num: '05',
    icon: TrendingUp,
    title: 'Progress Analytics',
    color: '#D6FF80',
    desc: 'Interactive charts for weight changes, calorie intake, protein consumption, workout consistency & goal completion.',
    tag: '5 Live Charts',
  },
  {
    num: '06',
    icon: Target,
    title: 'Smart Recommendations',
    color: '#36E6B5',
    desc: 'AI-driven coaching analyzing your profile and 14-day history to suggest foods, under-trained muscles & improvements.',
    tag: 'Adaptive Coach',
  },
  {
    num: '07',
    icon: History,
    title: 'Food & Workout History',
    color: '#D6FF80',
    desc: 'View, edit, rescale, and manage multi-day meal logs and completed workout sessions persisted in MongoDB.',
    tag: 'Full CRUD',
  },
  {
    num: '08',
    icon: ShieldCheck,
    title: 'Admin Control Center',
    color: '#36E6B5',
    desc: 'Role-protected dashboard to manage platform users, food nutrients, exercise library, workout plans & telemetry.',
    tag: 'Admin Suite',
  },
];

export default function LandingPage() {
  const [selectedMuscles, setSelectedMuscles] = useState(['Chest']);
  const [demoGoal, setDemoGoal] = useState('Muscle Building');

  const toggleMuscle = (m) => {
    setSelectedMuscles((prev) =>
      prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]
    );
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white overflow-x-hidden selection:bg-[#D6FF80] selection:text-[#050505]">
      {/* Sticky Freeletics-Inspired Navigation */}
      <header className="sticky top-0 z-40 bg-[#050505]/80 backdrop-blur-2xl border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#D6FF80] to-[#36E6B5] flex items-center justify-center shadow-[0_0_24px_rgba(214,255,128,0.3)] group-hover:scale-105 transition-transform">
              <Zap className="w-5 h-5 text-[#050505] fill-[#050505]" />
            </div>
            <span className="text-xl font-black tracking-tight uppercase">
              Fit<span className="text-[#D6FF80]">Verse</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold uppercase tracking-widest text-zinc-400">
            <a href="#body-lab" className="hover:text-[#D6FF80] transition-colors">
              3D Body Lab
            </a>
            <a href="#modules" className="hover:text-[#D6FF80] transition-colors">
              8 Core Modules
            </a>
            <a href="#performance" className="hover:text-[#36E6B5] transition-colors">
              Performance
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link to="/login" className="fv-btn-ghost text-xs px-4 py-2 rounded-full">
              Sign In
            </Link>
            <Link to="/register" className="fv-btn-primary text-xs px-5 py-2 rounded-full">
              Start Free <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Full-Bleed 3D Hero Stage */}
      <section className="relative min-h-[86vh] flex items-center fv-athletic-grid overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-90">
          <Athletic3DCanvas mode="hero" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#050505]/30 to-[#050505] pointer-events-none z-0" />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center w-full">
          <div className="lg:col-span-7 space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.1] backdrop-blur-md text-[11px] font-bold uppercase tracking-[0.2em] text-[#D6FF80]">
              <Flame className="w-3.5 h-3.5 text-[#36E6B5]" />
              Next-Gen 3D AI Fitness &amp; Nutrition OS
            </div>

            <h1 className="text-4xl sm:text-6xl xl:text-7xl font-black uppercase tracking-tight leading-[0.96]">
              TRAIN{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D6FF80] via-[#a9ff9c] to-[#36E6B5]">
                RELENTLESS.
              </span>
              <br />
              SCULPT IN{' '}
              <span className="text-[#D6FF80]">3D PRECISION.</span>
            </h1>

            <p className="text-sm sm:text-base text-zinc-300 max-w-xl leading-relaxed">
              Experience adaptive workout splits, personalized 5-meal nutrition plans, USDA-verified
              micronutrient intelligence, live Mifflin-St Jeor body analysis, and interactive 3D
              biometric telemetry — engineered for peak human performance.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link to="/register" className="fv-btn-primary rounded-full px-7 py-3.5 text-sm">
                Start Your Transformation <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="fv-btn-ghost rounded-full px-6 py-3.5 text-sm border-white/15"
              >
                <Play className="w-4 h-4 text-[#36E6B5] fill-[#36E6B5]" />
                Try Demo Athlete
              </Link>
            </div>

            {/* Live Hero Metric Pills */}
            <div className="grid grid-cols-3 gap-3 pt-4 max-w-lg">
              <div className="p-3.5 rounded-2xl bg-[#121316]/80 border border-white/[0.08] backdrop-blur-md">
                <p className="text-xl sm:text-2xl font-black text-[#D6FF80]">
                  <AnimatedCounter value={8} />
                </p>
                <p className="text-[11px] text-zinc-400 uppercase tracking-wider font-semibold">
                  AI Modules
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#121316]/80 border border-white/[0.08] backdrop-blur-md">
                <p className="text-xl sm:text-2xl font-black text-[#36E6B5]">
                  <AnimatedCounter value={17} />+
                </p>
                <p className="text-[11px] text-zinc-400 uppercase tracking-wider font-semibold">
                  Vitamins &amp; Minerals
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#121316]/80 border border-white/[0.08] backdrop-blur-md">
                <p className="text-xl sm:text-2xl font-black text-white">
                  360°
                </p>
                <p className="text-[11px] text-zinc-400 uppercase tracking-wider font-semibold">
                  3D Body Rig
                </p>
              </div>
            </div>
          </div>

          {/* Right: Floating 3D Telemetry Card */}
          <div className="lg:col-span-5 animate-float-slow">
            <Card tilt className="p-5 bg-[#111216]/90 border-white/[0.1] shadow-[0_30px_80px_rgba(0,0,0,0.85)]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#36E6B5]">
                  Live Athlete Telemetry
                </span>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#D6FF80]/15 text-[#D6FF80] font-bold">
                  {demoGoal}
                </span>
              </div>

              <Body3DModel
                bmi={23.9}
                bmr={1725}
                dailyCalorieTarget={2780}
                fitnessGoal={demoGoal}
                highlightedMuscles={selectedMuscles}
                onToggleMuscle={toggleMuscle}
              />

              <div className="mt-4 flex flex-wrap gap-1.5">
                {MUSCLES.map((m) => {
                  const active = selectedMuscles.includes(m);
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => toggleMuscle(m)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                        active
                          ? 'bg-red-600 text-white shadow-[0_0_12px_rgba(239,68,68,0.4)]'
                          : 'bg-white/[0.05] text-zinc-400 hover:text-white'
                      }`}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Kinetic Freeletics-style Performance Banner */}
      <section
        id="performance"
        className="border-y border-white/[0.07] bg-[#0A0B0E] py-6 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-wrap items-center justify-between gap-6">
          {[
            { label: 'Mifflin-St Jeor Engine', val: 'BMR + TDEE + BMI' },
            { label: 'Verified Nutrition', val: 'USDA FoodData + IFCT' },
            { label: 'Adaptive Training', val: '2–7 Day Equipment Splits' },
            { label: 'MongoDB Persistence', val: 'Real-Time History & Auth' },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-[#D6FF80] shadow-[0_0_12px_#D6FF80]" />
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold">
                  {item.label}
                </p>
                <p className="text-xs font-extrabold text-white">{item.val}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive 3D Workout Lab Showcase */}
      <section id="body-lab" className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 relative h-80 sm:h-96 rounded-3xl bg-[#0D0E12] border border-white/[0.08] overflow-hidden">
            <Athletic3DCanvas mode="dumbbell" />
            <div className="absolute bottom-4 left-4 right-4 p-3.5 rounded-2xl bg-black/65 backdrop-blur-md border border-white/[0.08] flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-[#D6FF80] font-bold">
                  3D Resistance Engine
                </p>
                <p className="text-xs font-bold text-white">
                  Full Gym • Dumbbells • Bodyweight • Bands
                </p>
              </div>
              <Dumbbell className="w-5 h-5 text-[#36E6B5]" />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#36E6B5]">
              Precision Engineering
            </p>
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight leading-tight">
              ADAPTIVE WORKOUTS &amp; <span className="text-[#D6FF80]">SCIENTIFIC NUTRITION</span>
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed max-w-2xl">
              Every training split, calorie target, and meal swap in FitVerse is backed by real
              MongoDB persistence and physiological formulas — no guesswork, no static templates.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              {['Muscle Building', 'Fat Loss', 'Lean Body / Body Recomposition', 'General Fitness'].map(
                (goal) => (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => setDemoGoal(goal)}
                    className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between ${
                      demoGoal === goal
                        ? 'bg-[#D6FF80]/15 border-[#D6FF80] text-white'
                        : 'bg-[#121316] border-white/[0.07] text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span className="text-xs font-bold">{goal}</span>
                    <ChevronRight className="w-4 h-4 text-[#D6FF80]" />
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 8 Core Modules Bento Grid */}
      <section id="modules" className="max-w-7xl mx-auto px-5 sm:px-8 pb-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#D6FF80] mb-2">
              Complete Platform Architecture
            </p>
            <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight">
              8 INTEGRATED <span className="text-[#36E6B5]">INTELLIGENCE MODULES</span>
            </h2>
          </div>
          <Link to="/register" className="fv-btn-teal rounded-full text-xs">
            Launch FitVerse OS <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Card
                key={mod.num}
                hover
                tilt
                className="flex flex-col justify-between p-5 bg-[#101115]"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className="w-10 h-10 rounded-2xl flex items-center justify-center"
                      style={{
                        backgroundColor: `${mod.color}18`,
                        border: `1px solid ${mod.color}35`,
                      }}
                    >
                      <Icon className="w-5 h-5" style={{ color: mod.color }} />
                    </div>
                    <span className="text-[11px] font-black tracking-widest text-zinc-600">
                      {mod.num}
                    </span>
                  </div>
                  <span
                    className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md mb-2"
                    style={{ backgroundColor: `${mod.color}15`, color: mod.color }}
                  >
                    {mod.tag}
                  </span>
                  <h3 className="text-base font-extrabold text-white mb-2">{mod.title}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">{mod.desc}</p>
                </div>

                <Link
                  to="/login"
                  className="mt-5 pt-3 border-t border-white/[0.06] inline-flex items-center gap-1.5 text-xs font-bold text-zinc-300 hover:text-[#D6FF80] transition-colors"
                >
                  Open Module <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="border-t border-white/[0.07] bg-gradient-to-b from-[#0A0B0E] to-[#050505] py-16">
        <div className="max-w-4xl mx-auto px-5 text-center space-y-5">
          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight">
            READY TO UNLOCK YOUR <span className="text-[#D6FF80]">PEAK FORM?</span>
          </h2>
          <p className="text-sm text-zinc-400 max-w-xl mx-auto">
            Create an athlete account in 30 seconds or sign in with our seeded demo profile to
            explore live workouts, nutrition analytics, and 3D biometric tracking.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/register" className="fv-btn-primary rounded-full px-8 py-3.5">
              Create Free Account <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/login" className="fv-btn-ghost rounded-full px-7 py-3.5">
              <Utensils className="w-4 h-4 text-[#36E6B5]" /> Demo Login
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
