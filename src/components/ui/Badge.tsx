import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  accent?: 'violet' | 'blue' | 'neutral' | 'emerald';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  accent = 'neutral',
  className = '',
}) => {
  const styles = {
    violet: 'bg-violet-500/10 text-violet-300 border-violet-500/25',
    blue: 'bg-blue-500/10 text-blue-300 border-blue-500/25',
    emerald: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
    neutral: 'bg-white/[0.04] text-zinc-300 border-white/10',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono tracking-wide border ${styles[accent]} ${className}`}
    >
      {children}
    </span>
  );
};
