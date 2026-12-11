import { useEffect, useState } from 'react';

export default function LoadingSpinner({ label = 'Loading FitVerse...', fullScreen = false }) {
  const [slowHint, setSlowHint] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlowHint(true), 4000);
    return () => clearTimeout(timer);
  }, []);

  const wrapperClass = fullScreen
    ? 'min-h-screen bg-[#050505] flex flex-col items-center justify-center gap-4 px-4 text-center'
    : 'py-14 flex flex-col items-center justify-center gap-3 px-4 text-center';

  return (
    <div className={wrapperClass}>
      <div className="relative w-11 h-11">
        <div className="absolute inset-0 rounded-full border-2 border-white/10" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#D6FF80] border-r-[#36E6B5] animate-spin" />
      </div>
      <p className="text-xs font-medium tracking-wide text-zinc-400">{label}</p>
      {slowHint && (
        <p className="text-[11px] text-zinc-500 max-w-xs animate-fade-up">
          Waking up backend service — free-tier cold starts may take up to 30 seconds.
        </p>
      )}
    </div>
  );
}
