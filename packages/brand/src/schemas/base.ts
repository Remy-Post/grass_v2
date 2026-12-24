import { z } from 'zod';

export const ContentItemBase = z.object({
  title: z.string().min(1),
  slug: z.string().min(1),
  enabled: z.boolean(),
  order: z.number().int().nonnegative(),
  /** French words for the fields of `data` that a visitor reads. Anything left out stays in English. */
  fr: z.record(z.string(), z.unknown()).optional(),
});

/** Puts the French words over the English ones. A name that is not in the English is a typing mistake. */
export function withFrench<T extends object>(english: T, fr: Record<string, unknown> = {}): T {
  const unknown = Object.keys(fr).filter((name) => !(name in english));
  if (unknown.length) throw new Error(`No English field is called ${unknown.join(', ')}`);
  return { ...english, ...fr };
}

export type ContentItemBase = z.infer<typeof ContentItemBase>;
