export function Avatar({ member, size = 'md', className = '' }) {
  const sizes = {
    xs: 'h-6 w-6 text-[10px]',
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-12 w-12 text-base',
    xl: 'h-14 w-14 text-lg',
  };

  const initials = member?.avatarInitials || member?.name?.slice(0, 2)?.toUpperCase() || 'SS';

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-[var(--border-primary)] bg-[var(--surface-secondary)] font-semibold text-[var(--text-primary)] ${sizes[size]} ${className}`}
      aria-label={member?.name || 'Member avatar'}
    >
      {initials}
    </div>
  );
}
