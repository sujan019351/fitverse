import { useState } from 'react';
import { Utensils, Dumbbell } from 'lucide-react';

export default function SmartImage({
  src,
  alt,
  className = '',
  fallbackType = 'food',
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const Icon = fallbackType === 'exercise' ? Dumbbell : Utensils;
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#16181d] to-[#0B0C0E] ${className}`}
      >
        <Icon className="w-8 h-8 text-[#36E6B5]/60" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
