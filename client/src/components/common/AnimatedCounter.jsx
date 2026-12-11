import { useEffect, useState } from 'react';

export default function AnimatedCounter({ value = 0, duration = 650, decimals = 0 }) {
  const numericTarget = Number(value) || 0;
  const [display, setDisplay] = useState(numericTarget);

  useEffect(() => {
    let startTime = null;
    let rafId;
    const startVal = 0;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min(1, (timestamp - startTime) / duration);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startVal + (numericTarget - startVal) * eased;
      setDisplay(decimals > 0 ? Number(current.toFixed(decimals)) : Math.round(current));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [numericTarget, duration, decimals]);

  return <span>{display}</span>;
}
