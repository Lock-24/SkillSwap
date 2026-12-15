const STATUS_STYLES = {
  Booked: 'bg-[var(--surface-secondary)] text-[var(--text-primary)] border-[var(--border-primary)]',
  Completed: 'bg-emerald-500/12 text-emerald-500 border-emerald-500/25',
  Cancelled: 'bg-rose-500/12 text-rose-500 border-rose-500/25',
  Beginner: 'bg-[var(--surface-secondary)] text-[var(--text-secondary)] border-[var(--border-primary)]',
  Intermediate: 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/25',
  Advanced: 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border-transparent',
  booking: 'bg-rose-500/12 text-rose-500 border-rose-500/25',
  refund: 'bg-amber-500/12 text-amber-500 border-amber-500/25',
  earning: 'bg-emerald-500/12 text-emerald-500 border-emerald-500/25',
  'Fully Booked': 'bg-[var(--surface-secondary)] text-[var(--text-muted)] border-[var(--border-primary)]',
};

export function StatusBadge({ label, variant, className = '' }) {
  const style =
    STATUS_STYLES[variant || label] ||
    'bg-[var(--surface-secondary)] text-[var(--text-secondary)] border-[var(--border-primary)]';

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize tracking-tight ${style} ${className}`}
    >
      {label}
    </span>
  );
}
