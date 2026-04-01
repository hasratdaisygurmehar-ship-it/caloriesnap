import React from 'react';
import { cn } from '@/lib/utils';

interface CalcButtonProps {
  label: string | React.ReactNode;
  onClick: () => void;
  variant?: 'default' | 'operator' | 'accent' | 'clear';
  className?: string;
}

export const CalcButton: React.FC<CalcButtonProps> = ({
  label,
  onClick,
  variant = 'default',
  className,
}) => {
  const baseStyles = "calc-btn-active h-16 w-full flex items-center justify-center text-xl font-semibold rounded-2xl transition-all duration-200 shadow-sm border border-transparent";
  
  const variants = {
    default: "bg-white text-foreground hover:bg-slate-50 active:bg-slate-100",
    operator: "bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80",
    accent: "bg-accent text-accent-foreground hover:bg-accent/90 active:bg-accent/80",
    clear: "bg-destructive/10 text-destructive hover:bg-destructive/20 active:bg-destructive/30",
  };

  return (
    <button
      onClick={onClick}
      className={cn(baseStyles, variants[variant], className)}
      aria-label={typeof label === 'string' ? label : 'button'}
    >
      {label}
    </button>
  );
};