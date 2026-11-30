import React from 'react';

interface FilterChipsProps {
  options: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
  wrap?: boolean;
  ariaLabel?: string;
}

export const FilterChips: React.FC<FilterChipsProps> = ({
  options,
  value,
  onChange,
  className = '',
  wrap = false,
  ariaLabel = 'Filter options',
}) => (
  <div
    role="group"
    aria-label={ariaLabel}
    className={`flex max-w-full items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs border border-slate-200/80 ${wrap ? 'flex-wrap justify-start overflow-visible sm:justify-end' : 'overflow-x-auto overscroll-x-contain custom-scrollbar sm:inline-flex'} ${className}`}
  >
    {options.map((f) => (
      <button
        key={f.id}
        onClick={() => onChange(f.id)}
        className={`min-h-9 whitespace-nowrap px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${wrap ? 'min-w-[5.25rem] flex-1 sm:flex-none' : 'shrink-0'} ${
          value === f.id
            ? 'bg-white text-slate-900 font-semibold shadow-xs'
            : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
        }`}
      >
        {f.label}
      </button>
    ))}
  </div>
);
