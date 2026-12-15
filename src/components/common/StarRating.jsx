import { Star } from 'lucide-react';
import { useState } from 'react';

export function StarRating({
  value = 0,
  interactive = false,
  onChange,
  size = 'sm',
}) {
  const [hovered, setHovered] = useState(0);
  const iconSize = size === 'lg' ? 'h-6 w-6' : size === 'md' ? 'h-5 w-5' : 'h-4 w-4';
  const displayValue = hovered || value;

  return (
    <div className="inline-flex items-center gap-1" role={interactive ? 'radiogroup' : undefined}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= displayValue;
        if (!interactive) {
          return (
            <Star
              key={star}
              className={`${iconSize} ${
                filled ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
              }`}
            />
          );
        }

        return (
          <button
            key={star}
            type="button"
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            onClick={() => onChange?.(star)}
            className="rounded p-0.5 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[#635BFF]"
            aria-label={`Rate ${star} ${star === 1 ? 'star' : 'stars'}`}
          >
            <Star
              className={`${iconSize} ${
                filled ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
