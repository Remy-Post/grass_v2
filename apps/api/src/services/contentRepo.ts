import type { ContentKind } from '@lawnguy/brand';
import { ContentItemModel } from '../models/ContentItem.js';
import { SiteSettingsModel } from '../models/SiteSettings.js';

/**
 * Public homepage payload: all enabled content keyed by kind, sorted by order.
 * One DB round-trip via $facet would be tighter but readability wins at this scale.
 */
export async function getHomepagePayload() {
  const [settingsDoc, items] = await Promise.all([
    SiteSettingsModel.findOne({ key: 'default' }).lean(),
    ContentItemModel.find({ enabled: true }).sort({ kind: 1, order: 1 }).lean(),
  ]);

  const content: Record<string, Array<Record<string, unknown>>> = {};
  for (const item of items) {
    const kind = item.kind as string;
    if (!content[kind]) content[kind] = [];
    content[kind].push({
      title: item.title,
      slug: item.slug,
      enabled: item.enabled,
      order: item.order,
      data: item.data,
      fr: item.fr,
    });
  }

  return {
    siteSettings: settingsDoc?.data ?? null,
    content,
  };
}

export async function upsertContentItem(args: {
  kind: ContentKind;
  title: string;
  slug: string;
  enabled: boolean;
  order: number;
  data: unknown;
  fr?: Record<string, unknown>;
}) {
  const { kind, slug, ...rest } = args;
  return ContentItemModel.findOneAndUpdate(
    { kind, slug },
    { kind, slug, ...rest },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  ).lean();
}

/** Gives content that was edited in the admin panel its first French words. It never changes later ones. */
export async function addMissingFrench(
  kind: ContentKind,
  slug: string,
  fr: Record<string, unknown>,
) {
  await ContentItemModel.updateOne({ kind, slug, fr: { $exists: false } }, { $set: { fr } });
}

export async function addMissingFrenchSettings(fr: Record<string, unknown>) {
  await SiteSettingsModel.updateOne(
    { key: 'default', 'data.fr': { $exists: false } },
    { $set: { 'data.fr': fr } },
  );
}

/** The quote form had its own list of services once. Left behind, its French half makes all French settings invalid. */
export async function dropOldFormServices() {
  await SiteSettingsModel.updateOne(
    { key: 'default' },
    { $unset: { 'data.quoteServices': '', 'data.fr.quoteServices': '' } },
  );
}

export async function upsertSiteSettings(
  data: unknown,
  { adminEditedAt }: { adminEditedAt?: Date } = {},
) {
  return SiteSettingsModel.findOneAndUpdate(
    { key: 'default' },
    { key: 'default', data, ...(adminEditedAt ? { adminEditedAt } : {}) },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  ).lean();
}
