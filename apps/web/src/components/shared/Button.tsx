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
  'inline-flex items-center justify-center gap-[0.3em] rounded-full text-center font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60';

const SIZES: Record<Size, string> = {
  sm: 'min-h-10 whitespace-nowrap px-3.5 text-sm sm:px-4.5',
  md: 'min-h-11 px-5 text-base',
  lg: 'min-h-13 px-7 text-lg',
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
};

export function LinkButton({ href, children, ...style }: LinkButtonProps) {
  return (
    <a href={href} className={buttonClasses(style)}>
      {children}
    </a>
  );
}

type ButtonProps = StyleProps & ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode };

export function Button({
  children,
  variant,
  size,
  className,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button {...rest} type={type} className={buttonClasses({ variant, size, className })}>
      {children}
    </button>
  );
}
