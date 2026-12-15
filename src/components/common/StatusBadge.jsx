const STATUS_STYLES = {
  Booked: 'bg-[#F5F6F8] text-[#111111] border-[#E5E7EB]',
  Completed: 'bg-emerald-50/80 text-emerald-700 border-emerald-200/80',
  Cancelled: 'bg-rose-50/80 text-rose-700 border-rose-200/80',
  Beginner: 'bg-[#F8F9FB] text-[#6B7280] border-[#E5E7EB]',
  Intermediate: 'bg-[#F5F6F8] text-[#111111] border-[#E5E7EB]',
  Advanced: 'bg-[#111111] text-white border-[#111111]',
  booking: 'bg-rose-50/80 text-rose-700 border-rose-200/80',
  refund: 'bg-amber-50/80 text-amber-700 border-amber-200/80',
  earning: 'bg-emerald-50/80 text-emerald-700 border-emerald-200/80',
  'Fully Booked': 'bg-[#F5F6F8] text-[#6B7280] border-[#E5E7EB]',
};

export function StatusBadge({ label, variant, className = '' }) {
  const style =
    STATUS_STYLES[variant || label] || 'bg-[#F5F6F8] text-[#6B7280] border-[#E5E7EB]';

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize tracking-tight ${style} ${className}`}
    >
      {label}
    </span>
  );
}
