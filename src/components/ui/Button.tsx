import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const baseClasses =
    'relative inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#06060A] disabled:opacity-50 disabled:pointer-events-none select-none';

  const sizeClasses: Record<'sm' | 'md' | 'lg', string> = {
    sm: 'text-xs px-3.5 py-2',
    md: 'text-sm px-5 py-2.5',
    lg: 'text-sm sm:text-base px-6 py-3',
  };

  const variantClasses: Record<'primary' | 'secondary' | 'ghost', string> = {
    primary:
      'bg-gradient-to-r from-violet-600 via-violet-500 to-blue-500 text-white shadow-[0_0_24px_-4px_rgba(139,92,246,0.55)] hover:shadow-[0_0_32px_-2px_rgba(59,130,246,0.65)] hover:brightness-110 active:scale-[0.98]',
    secondary:
      'bg-white/[0.04] text-zinc-100 border border-white/12 hover:bg-white/[0.08] hover:border-white/25 active:scale-[0.98]',
    ghost: 'text-zinc-400 hover:text-white hover:bg-white/[0.05]',
  };

  return (
    <button
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
