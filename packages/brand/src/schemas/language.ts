import { z } from 'zod';

export const LANGUAGES = ['en', 'fr'] as const;

export const Language = z.enum(LANGUAGES);

export type Language = z.infer<typeof Language>;
