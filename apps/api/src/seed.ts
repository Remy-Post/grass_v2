import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { promises as fs } from 'node:fs';
import {
  SiteSettings as SiteSettingsSchema,
  ContentItem,
  CONTENT_KINDS,
  inFrench,
  settingsInFrench,
  type ContentKind,
} from '@lawnguy/brand';
import { connectDb, disconnectDb } from './config/db.js';
import {
  addMissingFrench,
  addMissingFrenchSettings,
  upsertContentItem,
  dropOldFormServices,
  upsertSiteSettings,
} from './services/contentRepo.js';
import { logger } from './config/logger.js';
import { ContentItemModel } from './models/ContentItem.js';
import { SiteSettingsModel } from './models/SiteSettings.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// apps/api/src → repoRoot is 3 levels up. Same after compiling to apps/api/dist.
const repoRoot = path.resolve(__dirname, '../../..');

type RawWebsiteJson = {
  siteSettings: unknown;
  contentCollections: Record<
    string,
    Array<{
      title: string;
      slug: string;
      enabled: boolean;
      order: number;
      data: unknown;
      fr?: Record<string, unknown>;
    }>
  >;
};

async function readJson<T>(filename: string): Promise<T> {
  const filePath = path.join(repoRoot, filename);
  const text = await fs.readFile(filePath, 'utf8');
  return JSON.parse(text) as T;
}

/**
 * `--keep-admin-edits` (used on every deploy) updates content from website.json but skips
 * anything last saved in the admin panel, except to add French words where there are none yet.
 * Without it, website.json overwrites everything.
 */
const keepAdminEdits = process.argv.includes('--keep-admin-edits');

async function main(): Promise<void> {
  await connectDb();

  const edited = new Set<string>();
  let settingsEdited = false;
  if (keepAdminEdits) {
    const filter = { adminEditedAt: { $exists: true } };
    const docs = await ContentItemModel.find(filter, { kind: 1, slug: 1 }).lean();
    for (const doc of docs) edited.add(`${doc.kind}/${doc.slug}`);
    settingsEdited = (await SiteSettingsModel.exists({ key: 'default', ...filter })) !== null;
  }

  const website = await readJson<RawWebsiteJson>('website.json');

  // ── Site settings (singleton) ──
  const settings = SiteSettingsSchema.parse(website.siteSettings);
  settingsInFrench(settings);
  if (settingsEdited) {
    if (settings.fr) await addMissingFrenchSettings(settings.fr);
    await dropOldFormServices();
    logger.info('seed: siteSettings kept (edited in admin)');
  } else {
    await upsertSiteSettings(settings);
    logger.info('seed: siteSettings upserted');
  }

  // ── Content collections ──
  const counts: Record<string, number> = {};
  let total = 0;

  for (const kind of CONTENT_KINDS as ReadonlyArray<ContentKind>) {
    const items = website.contentCollections[kind] ?? [];
    for (const item of items) {
      const validated = ContentItem.parse({ kind, ...item });
      inFrench(validated);
      if (edited.has(`${kind}/${item.slug}`)) {
        if (validated.fr) await addMissingFrench(kind, item.slug, validated.fr);
        continue;
      }
      await upsertContentItem({
        kind: validated.kind,
        title: validated.title,
        slug: validated.slug,
        enabled: validated.enabled,
        order: validated.order,
        data: validated.data,
        fr: validated.fr,
      });
      total += 1;
    }
    counts[kind] = items.length;
  }

  logger.info({ counts, total, keptAdminEdits: edited.size }, 'seed: content upserted');
}

main()
  .then(async () => {
    await disconnectDb();
    process.exit(0);
  })
  .catch(async (err: unknown) => {
    logger.error({ err }, 'seed failed');
    await disconnectDb().catch(() => undefined);
    process.exit(1);
  });
