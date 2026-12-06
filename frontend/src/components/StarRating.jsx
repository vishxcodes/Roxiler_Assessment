import { useState } from 'react';
import { Star } from 'lucide-react';

export function StarDisplay({ value, count, emptyText = 'No ratings' }) {
  if (value == null) {
    return <span className="text-xs font-medium text-slate-400">{emptyText}</span>;
  }

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= Math.round(value)
                ? 'fill-amber-400 text-amber-400'
                : 'fill-slate-100 text-slate-300'
            }`}
          />
        ))}
      </div>
      <span className="font-semibold text-slate-800">{Number(value).toFixed(1)}</span>
      {typeof count === 'number' && (
        <span className="text-xs text-slate-400">({count})</span>
      )}
    </div>
  );
}

export function StarSelector({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  const activeValue = hovered || value || 0;

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1" onMouseLeave={() => setHovered(0)}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onMouseEnter={() => setHovered(star)}
            onClick={() => onChange(star)}
            className="rounded p-1 transition-transform hover:scale-110 cursor-pointer"
            aria-label={`Rate ${star} out of 5`}
          >
            <Star
              className={`h-7 w-7 transition-colors ${
                star <= activeValue
                  ? 'fill-amber-400 text-amber-400'
                  : 'fill-slate-100 text-slate-300'
              }`}
            />
          </button>
        ))}
      </div>
      <span className="text-sm font-medium text-slate-600">
        {activeValue ? `${activeValue} / 5` : 'Select a rating'}
      </span>
    </div>
  );
}
