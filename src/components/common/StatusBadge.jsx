const STATUS_STYLES = {
  Booked: 'bg-[#635BFF]/10 text-[#635BFF] border-[#635BFF]/20',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  Beginner: 'bg-sky-50 text-sky-700 border-sky-200',
  Intermediate: 'bg-amber-50 text-amber-700 border-amber-200',
  Advanced: 'bg-purple-50 text-purple-700 border-purple-200',
  booking: 'bg-rose-50 text-rose-700 border-rose-200',
  refund: 'bg-amber-50 text-amber-700 border-amber-200',
  earning: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Fully Booked': 'bg-slate-100 text-slate-600 border-slate-200',
};

export function StatusBadge({ label, variant, className = '' }) {
  const style =
    STATUS_STYLES[variant || label] || 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${style} ${className}`}
    >
      {label}
    </span>
  );
}
