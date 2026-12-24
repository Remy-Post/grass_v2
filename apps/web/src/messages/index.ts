import type { Language } from '@lawnguy/brand';
import { en, type Messages } from './en';
import { fr } from './fr';

export type { Messages };

export const messages: Record<Language, Messages> = { en, fr };
