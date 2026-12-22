import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Tone = 'default' | 'surface' | 'surface-alt' | 'mown';

type Props = {
  children: ReactNode;
  className?: string;
  id?: string;
  tone?: Tone;
  /** Id of the heading that names this section */
  labelledBy?: string;
};

const TONE: Record<Tone, string> = {
  default: '',
  surface: 'bg-surface',
  'surface-alt': 'bg-surface-alt',
  mown: 'mown',
};

export function Section({ children, className, id, tone = 'default', labelledBy }: Props) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn('py-16 sm:py-24', TONE[tone], className)}>
      {children}
    </section>
  );
}
