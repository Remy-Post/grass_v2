import { z } from 'zod';
import { withFrench } from './base.js';

export const TrustBadge = z.object({
  icon: z.string().min(1),
  label: z.string().min(1),
});

export const SiteSettings = z.object({
  businessName: z.string().min(1),
  phoneDisplay: z.string(),
  phoneHref: z.string(),
  emailDisplay: z.string(),
  emailHref: z.string(),
  serviceArea: z.string().min(1),

  // Brand colors
  brandColor: z.string(),
  brandDark: z.string(),
  accentColor: z.string(),
  bg: z.string(),
  surface: z.string(),
  surfaceAlt: z.string(),
  ink: z.string(),
  inkSoft: z.string(),
  inkMuted: z.string(),
  line: z.string(),
  grass: z.string(),

  // Hero
  heroBadge: z.string(),
  heroTitle: z.string(),
  heroEmphasis: z.string(),
  heroBody: z.string(),
  heroPhotoLabel: z.string(),

  // Trust
  socialScore: z.string(),
  socialCount: z.string(),
  googleBusinessProfileUrl: z.string(),
  trustBadges: z.array(TrustBadge),

  // Quote helper config
  quoteServices: z.array(z.string()),
  lawnSizes: z.array(z.string()),

  // Animation flags
  processSeamlessScroll: z.boolean(),
  /** The mower at the bottom of every page. The name is from an older animation. */
  footerDotAnimation: z.boolean(),

  /** French words for the settings a visitor reads. Anything left out stays in English. */
  fr: z.record(z.string(), z.unknown()).optional(),
});

/** The settings as a French visitor sees them. Throws when the French words do not fit. */
export function settingsInFrench(settings: SiteSettings): SiteSettings {
  return SiteSettings.parse(withFrench(settings, settings.fr));
}

export type TrustBadge = z.infer<typeof TrustBadge>;
export type SiteSettings = z.infer<typeof SiteSettings>;
