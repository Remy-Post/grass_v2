import Link from 'next/link';
import type { Route } from 'next';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'accent' | 'primary' | 'secondary' | 'on-photo' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

type StyleProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
};

const BASE =
  'inline-flex items-center justify-center gap-[0.3em] rounded-md text-center font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60';

const SIZES: Record<Size, string> = {
  sm: 'min-h-10 whitespace-nowrap px-3 text-sm sm:px-4',
  md: 'min-h-11 px-5 text-base',
  lg: 'min-h-13 px-6 text-lg',
};

/** Yellow means "ask for a quote" and nothing else. */
const VARIANTS: Record<Variant, string> = {
  accent: 'bg-accent text-asphalt hover:bg-accent-dark',
  primary: 'bg-brand text-surface hover:bg-brand-dark',
  secondary: 'border border-line bg-surface text-ink hover:border-ink-muted',
  'on-photo': 'border border-paper/70 bg-turf/40 text-paper hover:bg-turf/80',
  ghost: 'text-ink hover:bg-surface-alt',
};

function buttonClasses({ variant = 'primary', size = 'md', className }: StyleProps): string {
  return cn(BASE, SIZES[size], VARIANTS[variant], className);
}

type LinkButtonProps = StyleProps & {
  href: string;
  children: ReactNode;
  prefetch?: boolean;
  ariaLabel?: string;
};

export function LinkButton({ href, children, prefetch, ariaLabel, ...style }: LinkButtonProps) {
  const className = buttonClasses(style);
  if (/^(https?:|sms:|tel:|mailto:|#)/.test(href)) {
    return (
      <a href={href} className={className} aria-label={ariaLabel}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href as Route} className={className} prefetch={prefetch} aria-label={ariaLabel}>
      {children}
    </Link>
  );
}

type ButtonProps = StyleProps & ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode };

export function Button({ children, variant, size, className, type = 'button', ...rest }: ButtonProps) {
  return (
    <button {...rest} type={type} className={buttonClasses({ variant, size, className })}>
      {children}
    </button>
  );
}
