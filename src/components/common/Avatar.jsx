export function Avatar({ member, size = 'md', className = '' }) {
  const sizes = {
    xs: 'h-6 w-6 text-[10px]',
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-12 w-12 text-base',
    xl: 'h-14 w-14 text-lg',
  };

  const gradient = member?.avatarBg || 'from-[#635BFF] to-[#8B5CF6]';
  const initials = member?.avatarInitials || member?.name?.slice(0, 2)?.toUpperCase() || 'SS';

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${gradient} font-semibold text-white shadow-sm ring-2 ring-white ${sizes[size]} ${className}`}
      aria-label={member?.name || 'Member avatar'}
    >
      {initials}
    </div>
  );
}
