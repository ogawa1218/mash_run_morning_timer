import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import clsx from 'clsx';

interface Props {
  title?: string;
  onBack?: () => void;
  children: ReactNode;
  gradient?: 'calm' | 'wake' | 'run' | 'plain';
  contentClassName?: string;
  footer?: ReactNode;
}

const gradientClass: Record<NonNullable<Props['gradient']>, string> = {
  calm: 'bg-gradient-to-br from-white to-relax-orange-50',
  wake: 'bg-gradient-to-br from-relax-orange-50 to-relax-orange-200',
  run: 'bg-gradient-to-br from-relax-orange-500 to-relax-orange-700 text-white',
  plain: 'bg-warm-gray-50',
};

export const ScreenShell = ({
  title,
  onBack,
  children,
  gradient = 'calm',
  contentClassName,
  footer,
}: Props) => {
  return (
    <div
      className={clsx(
        'min-h-screen flex flex-col transition-colors duration-700',
        gradientClass[gradient],
      )}
      style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {(title || onBack) && (
        <header className="flex items-center px-4 py-3 gap-2">
          {onBack && (
            <button
              onClick={onBack}
              aria-label="戻る"
              className="p-2 rounded-full hover:bg-white/30 active:scale-95 transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          {title && (
            <h1 className="text-sm font-medium uppercase tracking-widest opacity-70">
              {title}
            </h1>
          )}
        </header>
      )}
      <main
        className={clsx(
          'flex-1 flex flex-col px-5 pb-6',
          contentClassName,
        )}
      >
        {children}
      </main>
      {footer && (
        <footer className="px-5 pb-6 pt-2">{footer}</footer>
      )}
    </div>
  );
};
