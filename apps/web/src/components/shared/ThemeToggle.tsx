'use client';

import { cn } from '@/lib/cn';
import { saveTheme, useTheme } from '@/lib/use-theme';
import { Icon } from './Icon';

export function ThemeToggle({ label, className }: { label: string; className?: string }) {
  const night = useTheme() === 'night';
  const change = () => {
    const next = night ? 'light' : 'night';
    if (document.startViewTransition) document.startViewTransition(() => saveTheme(next));
    else saveTheme(next);
  };
  return (
    <button
      type="button"
      onClick={change}
      aria-label={label}
      aria-pressed={night}
      className={cn(
        'size-11 shrink-0 place-items-center rounded-full text-ink-soft transition-colors hover:bg-surface-alt hover:text-ink',
        className,
      )}
    >
      <Icon name={night ? 'Moon' : 'Sun'} size={20} />
    </button>
  );
}
