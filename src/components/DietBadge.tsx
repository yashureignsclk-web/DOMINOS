import React from 'react';
import { DietType } from '../types';

interface DietBadgeProps {
  diet: DietType;
  size?: 'sm' | 'md';
  className?: string;
}

export const DietBadge: React.FC<DietBadgeProps> = ({
  diet,
  size = 'md',
  className = '',
}) => {
  const boxSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';

  if (diet === 'veg') {
    return (
      <span
        className={`${boxSize} rounded-[3px] bg-white/95 dark:bg-[#0F131D]/95 border border-[#006c47]/40 dark:border-emerald-500/50 flex items-center justify-center shrink-0 shadow-xs ${className}`}
        title="Vegetarian"
        aria-label="Vegetarian"
      >
        <span className="w-2 h-2 rounded-full bg-[#006c47] dark:bg-emerald-400" />
      </span>
    );
  }

  if (diet === 'non-veg') {
    return (
      <span
        className={`${boxSize} rounded-[3px] bg-white/95 dark:bg-[#0F131D]/95 border border-[#bb0027]/40 dark:border-[#E31837]/50 flex items-center justify-center shrink-0 shadow-xs ${className}`}
        title="Non-Vegetarian"
        aria-label="Non-Vegetarian"
      >
        <span className="w-0 h-0 border-l-[3.5px] border-l-transparent border-r-[3.5px] border-r-transparent border-b-[6px] border-b-[#bb0027] dark:border-b-[#E31837]" />
      </span>
    );
  }

  return (
    <span
      className={`${boxSize} rounded-[3px] bg-white/95 dark:bg-[#0F131D]/95 border border-[#006491]/40 dark:border-[#8cceff]/50 flex items-center justify-center shrink-0 shadow-xs ${className}`}
      title="Beverage"
      aria-label="Beverage"
    >
      <span className="w-2 h-2 rounded-full bg-[#006491] dark:bg-[#8cceff]" />
    </span>
  );
};
