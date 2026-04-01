import React from 'react';

interface DisplayProps {
  value: string;
  expression: string;
}

export const Display: React.FC<DisplayProps> = ({ value, expression }) => {
  return (
    <div className="flex flex-col items-end justify-end w-full h-32 px-6 py-4 mb-4 bg-white/50 backdrop-blur-sm rounded-2xl border border-border shadow-inner overflow-hidden">
      <div className="text-sm font-medium text-muted-foreground truncate h-6 mb-1">
        {expression}
      </div>
      <div className="text-4xl font-bold text-foreground tabular-nums tracking-tight overflow-x-auto whitespace-nowrap scrollbar-hide w-full text-right">
        {value}
      </div>
    </div>
  );
};