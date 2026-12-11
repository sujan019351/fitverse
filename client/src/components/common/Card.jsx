import { useRef } from 'react';

export function Card({ children, className = '', hover = false, tilt = false, ...rest }) {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!tilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const y = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    cardRef.current.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(
      x * 5
    ).toFixed(2)}deg) translateY(-2px)`;
  };

  const handleMouseLeave = () => {
    if (!tilt || !cardRef.current) return;
    cardRef.current.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)';
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`${hover ? 'fv-card-hover' : 'fv-card'} ${
        tilt ? 'fv-card-3d' : ''
      } p-5 md:p-6 ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, badge }) {
  return (
    <div className="flex items-start justify-between gap-3 mb-5">
      <div>
        <div className="flex items-center gap-2.5">
          <h3 className="text-base md:text-lg font-semibold text-white tracking-tight">
            {title}
          </h3>
          {badge}
        </div>
        {subtitle && <p className="text-xs text-zinc-400 mt-0.5">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
