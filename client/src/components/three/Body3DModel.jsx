import { useState } from 'react';
import { RotateCw, Layers } from 'lucide-react';

const MUSCLE_INFO = {
  Chest: {
    label: 'CHEST',
    muscles: ['Pectoralis Major', 'Pectoralis Minor', 'Serratus Anterior'],
    view: 'front',
  },
  Shoulders: {
    label: 'SHOULDERS',
    muscles: ['Anterior Deltoid', 'Lateral Deltoid', 'Posterior Deltoid'],
    view: 'front',
  },
  Arms: {
    label: 'ARMS',
    muscles: ['Biceps Brachii', 'Triceps Brachii', 'Brachioradialis'],
    view: 'front',
  },
  Abs: {
    label: 'CORE & ABS',
    muscles: ['Rectus Abdominis', 'External Obliques', 'Serratus'],
    view: 'front',
  },
  Legs: {
    label: 'LEGS',
    muscles: ['Quadriceps', 'Hamstrings', 'Gastrocnemius'],
    view: 'front',
  },
  Back: {
    label: 'BACK',
    muscles: ['Latissimus Dorsi', 'Trapezius', 'Rhomboids & Erectors'],
    view: 'back',
  },
};

/**
 * Real Human Athlete Interactive Muscle Anatomy Selector
 * Displays photorealistic studio front & back athlete photos on a seamless #050505 backdrop.
 * Clicking any muscle group (Chest, Shoulders, Arms, Abs, Legs, Back) shades that exact
 * anatomical muscle region on the real human body in glowing crimson red.
 */
export default function Body3DModel({
  bmi = 23.5,
  fitnessGoal = 'Lean Body / Body Recomposition',
  highlightedMuscles = [],
  onToggleMuscle,
  bmr = 1720,
  dailyCalorieTarget = 2200,
  className = '',
}) {
  const [view, setView] = useState('front'); // 'front' | 'back'
  const [internalSelected, setInternalSelected] = useState(['Chest']);
  const [hoveredZone, setHoveredZone] = useState(null);

  const activeMuscles = onToggleMuscle ? highlightedMuscles : internalSelected;
  const activeSet = new Set(activeMuscles);

  const handleZoneClick = (zone) => {
    if (zone === 'Back' && view === 'front') {
      setView('back');
    }
    if (onToggleMuscle) {
      onToggleMuscle(zone);
    } else {
      setInternalSelected((prev) =>
        prev.includes(zone) ? prev.filter((m) => m !== zone) : [...prev, zone]
      );
    }
  };

  const isZoneActive = (zone) => activeSet.has(zone);
  const isZoneHovered = (zone) => hoveredZone === zone;

  const getOverlayOpacity = (zone) => {
    if (isZoneActive(zone)) return 0.72;
    if (isZoneHovered(zone)) return 0.42;
    return 0;
  };

  const getStrokeOpacity = (zone) => {
    if (isZoneActive(zone)) return 0.85;
    if (isZoneHovered(zone)) return 0.55;
    return 0;
  };

  const focusedZone = hoveredZone || activeMuscles[activeMuscles.length - 1] || 'Chest';
  const info = MUSCLE_INFO[focusedZone] || MUSCLE_INFO.Chest;

  return (
    <div
      className={`relative rounded-3xl bg-[#050505] border border-white/[0.08] overflow-hidden select-none ${className}`}
    >
      {/* Top Bar */}
      <div className="px-4 pt-3.5 pb-2 flex items-center justify-between gap-2 border-b border-white/[0.05] bg-[#08090C]">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-[10px] font-bold uppercase tracking-wider text-red-400">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            Real Human Anatomy
          </span>
          <span className="hidden sm:inline text-[11px] text-zinc-400">
            Click directly on Chest, Shoulders, Arms, Abs, Legs or Back
          </span>
        </div>

        <div className="flex items-center gap-1.5 bg-white/[0.04] border border-white/[0.08] rounded-full p-0.5">
          <button
            type="button"
            onClick={() => setView('front')}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
              view === 'front' ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Front
          </button>
          <button
            type="button"
            onClick={() => setView('back')}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
              view === 'back' ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Back
          </button>
          <RotateCw
            onClick={() => setView((v) => (v === 'front' ? 'back' : 'front'))}
            className="w-3.5 h-3.5 text-zinc-400 hover:text-white mr-1.5 cursor-pointer"
          />
        </div>
      </div>

      {/* Main Real Human Photo + Red Muscle Shader Overlay + Callouts */}
      <div className="relative px-4 py-3 flex flex-col sm:flex-row items-center justify-center gap-5 bg-[#050505]">
        {/* Real Human Photo Container (exact 832x1248 => 2:3 ratio) */}
        <div className="relative w-[240px] sm:w-[270px] aspect-[2/3] shrink-0 rounded-2xl overflow-hidden bg-[#050505]">
          <img
            src={
              view === 'front'
                ? `${import.meta.env.BASE_URL}images/athlete-front.jpg`
                : `${import.meta.env.BASE_URL}images/athlete-back.jpg`
            }
            alt={view === 'front' ? 'Real Human Front Anatomy' : 'Real Human Back Anatomy'}
            className="w-full h-full object-cover block pointer-events-none select-none"
            draggable={false}
          />

          {/* Seamless vignette fade into #050505 card background */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              boxShadow: 'inset 0 0 28px 10px #050505',
            }}
          />

          {/* Interactive SVG Muscle Shading Overlay aligned 1:1 to 832x1248 photo */}
          <svg
            viewBox="0 0 832 1248"
            className="absolute inset-0 w-full h-full"
            preserveAspectRatio="none"
            style={{ mixBlendMode: 'normal' }}
          >
            <defs>
              <radialGradient id="realRedMuscle" cx="50%" cy="45%" r="65%">
                <stop offset="0%" stopColor="#ff4d2e" />
                <stop offset="50%" stopColor="#d91616" />
                <stop offset="100%" stopColor="#6e0909" />
              </radialGradient>

              <filter id="muscleFeather" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="11" />
              </filter>
            </defs>

            {view === 'front' ? (
              <>
                {/* SHOULDERS (Front Deltoids) */}
                <g
                  className="cursor-pointer"
                  onClick={() => handleZoneClick('Shoulders')}
                  onMouseEnter={() => setHoveredZone('Shoulders')}
                  onMouseLeave={() => setHoveredZone(null)}
                >
                  <path
                    d="M322 284 Q276 286 254 328 Q248 368 274 398 Q304 378 318 338 Z"
                    fill="url(#realRedMuscle)"
                    filter="url(#muscleFeather)"
                    opacity={getOverlayOpacity('Shoulders')}
                    style={{ mixBlendMode: 'color' }}
                  />
                  <path
                    d="M510 284 Q556 286 578 328 Q584 368 558 398 Q528 378 514 338 Z"
                    fill="url(#realRedMuscle)"
                    filter="url(#muscleFeather)"
                    opacity={getOverlayOpacity('Shoulders')}
                    style={{ mixBlendMode: 'color' }}
                  />
                  {/* Subtle glowing outline when selected/hovered */}
                  <path
                    d="M322 284 Q276 286 254 328 Q248 368 274 398 Q304 378 318 338 Z M510 284 Q556 286 578 328 Q584 368 558 398 Q528 378 514 338 Z"
                    fill="rgba(239, 35, 35, 0.25)"
                    stroke="#ff3b30"
                    strokeWidth="2.5"
                    opacity={getStrokeOpacity('Shoulders')}
                  />
                </g>

                {/* CHEST (Pectoralis Major & Minor) */}
                <g
                  className="cursor-pointer"
                  onClick={() => handleZoneClick('Chest')}
                  onMouseEnter={() => setHoveredZone('Chest')}
                  onMouseLeave={() => setHoveredZone(null)}
                >
                  {/* Left Pec */}
                  <path
                    d="M412 312 L322 308 Q308 352 312 396 Q336 426 404 418 Q414 378 412 312 Z"
                    fill="url(#realRedMuscle)"
                    filter="url(#muscleFeather)"
                    opacity={getOverlayOpacity('Chest')}
                  />
                  {/* Right Pec */}
                  <path
                    d="M420 312 L510 308 Q524 352 520 396 Q496 426 428 418 Q418 378 420 312 Z"
                    fill="url(#realRedMuscle)"
                    filter="url(#muscleFeather)"
                    opacity={getOverlayOpacity('Chest')}
                  />
                  <path
                    d="M412 312 L322 308 Q308 352 312 396 Q336 426 404 418 Q414 378 412 312 Z M420 312 L510 308 Q524 352 520 396 Q496 426 428 418 Q418 378 420 312 Z"
                    fill="rgba(239, 35, 35, 0.28)"
                    stroke="#ff3b30"
                    strokeWidth="2.5"
                    opacity={getStrokeOpacity('Chest')}
                  />
                </g>

                {/* ABS & CORE (Rectus Abdominis + Obliques) */}
                <g
                  className="cursor-pointer"
                  onClick={() => handleZoneClick('Abs')}
                  onMouseEnter={() => setHoveredZone('Abs')}
                  onMouseLeave={() => setHoveredZone(null)}
                >
                  <path
                    d="M324 418 L508 418 L502 572 Q416 588 330 572 Z"
                    fill="url(#realRedMuscle)"
                    filter="url(#muscleFeather)"
                    opacity={getOverlayOpacity('Abs')}
                  />
                  <path
                    d="M324 418 L508 418 L502 572 Q416 588 330 572 Z"
                    fill="rgba(239, 35, 35, 0.26)"
                    stroke="#ff3b30"
                    strokeWidth="2.5"
                    opacity={getStrokeOpacity('Abs')}
                  />
                </g>

                {/* ARMS (Biceps & Forearms) */}
                <g
                  className="cursor-pointer"
                  onClick={() => handleZoneClick('Arms')}
                  onMouseEnter={() => setHoveredZone('Arms')}
                  onMouseLeave={() => setHoveredZone(null)}
                >
                  {/* Left Arm */}
                  <path
                    d="M254 388 Q232 454 226 512 L202 642 L238 648 L272 522 Q294 452 294 394 Z"
                    fill="url(#realRedMuscle)"
                    filter="url(#muscleFeather)"
                    opacity={getOverlayOpacity('Arms')}
                  />
                  {/* Right Arm */}
                  <path
                    d="M578 388 Q600 454 606 512 L630 642 L594 648 L560 522 Q538 452 538 394 Z"
                    fill="url(#realRedMuscle)"
                    filter="url(#muscleFeather)"
                    opacity={getOverlayOpacity('Arms')}
                  />
                  <path
                    d="M254 388 Q232 454 226 512 L202 642 L238 648 L272 522 Q294 452 294 394 Z M578 388 Q600 454 606 512 L630 642 L594 648 L560 522 Q538 452 538 394 Z"
                    fill="rgba(239, 35, 35, 0.26)"
                    stroke="#ff3b30"
                    strokeWidth="2.5"
                    opacity={getStrokeOpacity('Arms')}
                  />
                </g>

                {/* LEGS (Quads & Calves below shorts) */}
                <g
                  className="cursor-pointer"
                  onClick={() => handleZoneClick('Legs')}
                  onMouseEnter={() => setHoveredZone('Legs')}
                  onMouseLeave={() => setHoveredZone(null)}
                >
                  {/* Left Quad & Calf */}
                  <path
                    d="M306 785 L392 785 L386 895 L312 895 Z M314 935 L382 935 L370 1120 L328 1120 Z"
                    fill="url(#realRedMuscle)"
                    filter="url(#muscleFeather)"
                    opacity={getOverlayOpacity('Legs')}
                  />
                  {/* Right Quad & Calf */}
                  <path
                    d="M440 785 L526 785 L520 895 L446 895 Z M450 935 L518 935 L504 1120 L462 1120 Z"
                    fill="url(#realRedMuscle)"
                    filter="url(#muscleFeather)"
                    opacity={getOverlayOpacity('Legs')}
                  />
                  <path
                    d="M306 785 L392 785 L386 895 L312 895 Z M440 785 L526 785 L520 895 L446 895 Z M314 935 L382 935 L370 1120 L328 1120 Z M450 935 L518 935 L504 1120 L462 1120 Z"
                    fill="rgba(239, 35, 35, 0.26)"
                    stroke="#ff3b30"
                    strokeWidth="2.5"
                    opacity={getStrokeOpacity('Legs')}
                  />
                </g>
              </>
            ) : (
              <>
                {/* BACK (Traps, Lats, Rhomboids & Lower Back) */}
                <g
                  className="cursor-pointer"
                  onClick={() => handleZoneClick('Back')}
                  onMouseEnter={() => setHoveredZone('Back')}
                  onMouseLeave={() => setHoveredZone(null)}
                >
                  <path
                    d="M358 248 L474 248 L528 320 Q536 410 498 552 L334 552 Q296 410 304 320 Z"
                    fill="url(#realRedMuscle)"
                    filter="url(#muscleFeather)"
                    opacity={getOverlayOpacity('Back')}
                  />
                  <path
                    d="M358 248 L474 248 L528 320 Q536 410 498 552 L334 552 Q296 410 304 320 Z"
                    fill="rgba(239, 35, 35, 0.28)"
                    stroke="#ff3b30"
                    strokeWidth="2.5"
                    opacity={getStrokeOpacity('Back')}
                  />
                </g>

                {/* REAR SHOULDERS */}
                <g
                  className="cursor-pointer"
                  onClick={() => handleZoneClick('Shoulders')}
                  onMouseEnter={() => setHoveredZone('Shoulders')}
                  onMouseLeave={() => setHoveredZone(null)}
                >
                  <path
                    d="M308 286 Q268 292 252 332 Q248 368 274 392 Q300 372 308 334 Z M524 286 Q564 292 580 332 Q584 368 558 392 Q532 372 524 334 Z"
                    fill="url(#realRedMuscle)"
                    filter="url(#muscleFeather)"
                    opacity={getOverlayOpacity('Shoulders')}
                  />
                  <path
                    d="M308 286 Q268 292 252 332 Q248 368 274 392 Q300 372 308 334 Z M524 286 Q564 292 580 332 Q584 368 558 392 Q532 372 524 334 Z"
                    fill="rgba(239, 35, 35, 0.26)"
                    stroke="#ff3b30"
                    strokeWidth="2.5"
                    opacity={getStrokeOpacity('Shoulders')}
                  />
                </g>

                {/* TRICEPS & FOREARMS */}
                <g
                  className="cursor-pointer"
                  onClick={() => handleZoneClick('Arms')}
                  onMouseEnter={() => setHoveredZone('Arms')}
                  onMouseLeave={() => setHoveredZone(null)}
                >
                  <path
                    d="M254 390 Q236 456 234 516 L242 642 L274 642 L286 518 Q296 452 294 394 Z M578 390 Q596 456 598 516 L590 642 L558 642 L546 518 Q536 452 538 394 Z"
                    fill="url(#realRedMuscle)"
                    filter="url(#muscleFeather)"
                    opacity={getOverlayOpacity('Arms')}
                  />
                  <path
                    d="M254 390 Q236 456 234 516 L242 642 L274 642 L286 518 Q296 452 294 394 Z M578 390 Q596 456 598 516 L590 642 L558 642 L546 518 Q536 452 538 394 Z"
                    fill="rgba(239, 35, 35, 0.26)"
                    stroke="#ff3b30"
                    strokeWidth="2.5"
                    opacity={getStrokeOpacity('Arms')}
                  />
                </g>

                {/* HAMSTRINGS & CALVES */}
                <g
                  className="cursor-pointer"
                  onClick={() => handleZoneClick('Legs')}
                  onMouseEnter={() => setHoveredZone('Legs')}
                  onMouseLeave={() => setHoveredZone(null)}
                >
                  <path
                    d="M312 812 L388 812 L374 1125 L328 1125 Z M444 812 L520 812 L504 1125 L458 1125 Z"
                    fill="url(#realRedMuscle)"
                    filter="url(#muscleFeather)"
                    opacity={getOverlayOpacity('Legs')}
                  />
                  <path
                    d="M312 812 L388 812 L374 1125 L328 1125 Z M444 812 L520 812 L504 1125 L458 1125 Z"
                    fill="rgba(239, 35, 35, 0.26)"
                    stroke="#ff3b30"
                    strokeWidth="2.5"
                    opacity={getStrokeOpacity('Legs')}
                  />
                </g>
              </>
            )}
          </svg>
        </div>

        {/* Right Side: Red Anatomical Callout Labels & Quick Muscle Selectors */}
        <div className="w-full sm:w-52 space-y-3 z-10">
          <div className="rounded-xl overflow-hidden border border-red-600/50 shadow-[0_14px_32px_rgba(220,38,38,0.2)] bg-[#111216]">
            <div className="bg-red-600 px-3 py-1.5 text-[11px] font-black uppercase tracking-widest text-white text-center">
              {info.label}
            </div>
            <div className="p-3 space-y-1.5">
              {info.muscles.map((m) => (
                <div key={m} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                  <p className="text-[11px] font-bold uppercase tracking-wide text-zinc-100">{m}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">
              Select Muscle Groups
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {Object.keys(MUSCLE_INFO).map((zone) => {
                const active = isZoneActive(zone);
                return (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => handleZoneClick(zone)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border transition-all ${
                      active
                        ? 'bg-red-600 text-white border-red-500 shadow-[0_0_14px_rgba(239,68,68,0.45)]'
                        : 'bg-white/[0.04] border-white/[0.08] text-zinc-300 hover:border-red-500/50 hover:text-white'
                    }`}
                  >
                    {zone}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Telemetry Strip */}
      <div className="px-4 py-3 border-t border-white/[0.06] bg-[#08090C] flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-3">
          <span className="text-zinc-400">
            BMI <strong className="text-white">{bmi}</strong>
          </span>
          <span className="text-zinc-400">
            BMR <strong className="text-[#36E6B5]">{bmr} kcal</strong>
          </span>
          <span className="text-zinc-400">
            Target <strong className="text-[#D6FF80]">{dailyCalorieTarget} kcal</strong>
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-[10px] text-red-400 font-semibold">
          <Layers className="w-3 h-3" />
          {activeMuscles.length > 0
            ? `Shaded: ${activeMuscles.join(', ')}`
            : `${fitnessGoal} • Click body parts`}
        </span>
      </div>
    </div>
  );
}
