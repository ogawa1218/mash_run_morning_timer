import type { ButtonHTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'lg' | 'md' | 'sm';
  icon?: ReactNode;
}

const base =
  'inline-flex items-center justify-center gap-3 rounded-full font-medium transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 select-none';

const variants: Record<NonNullable<Props['variant']>, string> = {
  primary:
    'bg-relax-orange-500 text-white hover:bg-relax-orange-600 shadow-lg shadow-relax-orange-500/30',
  secondary:
    'bg-white text-relax-orange-700 hover:bg-relax-orange-50 shadow border border-relax-orange-100',
  ghost:
    'bg-transparent text-warm-gray-700 hover:bg-warm-gray-100',
  danger:
    'bg-white text-red-600 hover:bg-red-50 border border-red-200',
};

const sizes: Record<NonNullable<Props['size']>, string> = {
  lg: 'px-8 py-6 text-2xl min-h-[5rem]',
  md: 'px-6 py-3 text-lg',
  sm: 'px-4 py-2 text-base',
};

export const BigButton = ({
  variant = 'primary',
  size = 'lg',
  icon,
  children,
  className,
  onClick,
  ...rest
}: Props) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (navigator.vibrate) {
      try {
        navigator.vibrate(30);
      } catch {
        // ignore
      }
    }
    onClick?.(e);
  };
  return (
    <button
      className={clsx(base, variants[variant], sizes[size], className)}
      onClick={handleClick}
      {...rest}
    >
      {icon}
      <span>{children}</span>
    </button>
  );
};
