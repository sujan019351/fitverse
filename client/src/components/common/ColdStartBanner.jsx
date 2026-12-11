import { useEffect, useState } from 'react';
import { Server } from 'lucide-react';

export default function ColdStartBanner() {
  const [waking, setWaking] = useState(false);

  useEffect(() => {
    const onColdStart = (e) => {
      setWaking(Boolean(e.detail?.active));
    };
    window.addEventListener('fitverse:cold-start', onColdStart);
    return () => window.removeEventListener('fitverse:cold-start', onColdStart);
  }, []);

  if (!waking) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm rounded-2xl bg-[#121316]/95 border border-[#D6FF80]/40 px-4 py-3 shadow-2xl backdrop-blur-xl flex items-center gap-3 animate-fade-up">
      <div className="w-8 h-8 rounded-xl bg-[#D6FF80]/15 flex items-center justify-center shrink-0">
        <Server className="w-4 h-4 text-[#D6FF80] animate-pulse" />
      </div>
      <div>
        <p className="text-xs font-bold text-white">Waking up FitVerse server...</p>
        <p className="text-[11px] text-zinc-400">
          Free-tier backend cold starts can take 20–40 seconds on first request.
        </p>
      </div>
    </div>
  );
}
