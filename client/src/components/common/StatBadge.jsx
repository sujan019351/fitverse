export default function StatBadge({ label, variant = 'lime' }) {
  const styles = {
    lime: 'bg-[#D6FF80]/15 text-[#D6FF80] border-[#D6FF80]/30',
    teal: 'bg-[#36E6B5]/15 text-[#36E6B5] border-[#36E6B5]/30',
    muted: 'bg-white/[0.06] text-zinc-300 border-white/[0.08]',
    amber: 'bg-amber-400/15 text-amber-300 border-amber-400/30',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
        styles[variant] || styles.muted
      }`}
    >
      {label}
    </span>
  );
}
