// Seed the Sanity dataset with bilingual articles from scripts/seed-data/*.json.
// Idempotent: deterministic _ids + createOrReplace, so re-running updates in place.
//
// Usage (loads env first):
//   set -a; . ./.env.local; set +a; node scripts/seed-articles.mjs
//
// Requires SANITY_API_WRITE_TOKEN (Editor role) + NEXT_PUBLIC_SANITY_PROJECT_ID/DATASET.

import {readFileSync, readdirSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const dataDir = join(here, 'seed-data');

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
const token = process.env.SANITY_API_WRITE_TOKEN;
const apiVersion = '2026-05-19';

if (!projectId || !token) {
  console.error('Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_API_WRITE_TOKEN.');
  process.exit(1);
}

const META_FIELD = {
  livros: 'bookMeta',
  futebol: 'footballMeta',
  viagens: 'travelMeta',
  videojogos: 'gameMeta'
};
const META_TYPE = META_FIELD; // object type name == field name

const key = () => randomUUID().slice(0, 12);

function toBlocks(body, lang) {
  return body.map((b) => ({
    _type: 'block',
    _key: key(),
    style: b.style === 'h2' ? 'h2' : b.style === 'blockquote' ? 'blockquote' : 'normal',
    markDefs: [],
    children: [{_type: 'span', _key: key(), text: b[lang] ?? '', marks: []}]
  }));
}

function isoDaysAgo(days) {
  const d = new Date();
  d.setDate(d.getDate() - (days ?? 0));
  return d.toISOString();
}

// Resolve seed `meta` into a Sanity meta object. `screenshots` entries are
// placeholder strings ("SHOT") that we swap for image references to a single
// uploaded asset; the other fields pass through untouched.
function buildMeta(category, meta, assetId) {
  if (!meta) return {_type: META_TYPE[category]};
  const {screenshots, finishedDaysAgo, ...rest} = meta;
  const out = {_type: META_TYPE[category], ...rest};
  if (typeof finishedDaysAgo === 'number') out.finishedDate = isoDaysAgo(finishedDaysAgo).slice(0, 10);
  if (Array.isArray(screenshots) && assetId) {
    out.screenshots = screenshots.map(() => ({
      _type: 'image',
      _key: key(),
      asset: {_type: 'reference', _ref: assetId},
      alt: 'Gameplay capture',
      caption: 'Seeded placeholder'
    }));
  }
  return out;
}

function buildDoc(category, index, art, lang, assetId) {
  const doc = {
    _id: `seed-${category}-${index}-${lang}`,
    _type: 'article',
    language: lang,
    category,
    title: art.title[lang],
    slug: {_type: 'slug', current: art.slug[lang]},
    excerpt: art.excerpt?.[lang] ?? '',
    publishedAt: isoDaysAgo(art.publishedDaysAgo),
    body: toBlocks(art.body ?? [], lang),
    [META_FIELD[category]]: buildMeta(category, art.meta, assetId)
  };
  if (art.cover && assetId) {
    doc.coverImage = {_type: 'image', _key: key(), asset: {_type: 'reference', _ref: assetId}, alt: art.title[lang]};
  }
  return doc;
}

// Upload a placeholder image once and return its asset _id. Sanity de-dupes by
// content hash, so re-running is idempotent.
async function uploadPlaceholderImage() {
  const filePath = join(here, '..', 'public', 'rui-stadium.webp');
  const bytes = readFileSync(filePath);
  const res = await fetch(
    `https://${projectId}.api.sanity.io/v${apiVersion}/assets/images/${dataset}`,
    {
      method: 'POST',
      headers: {Authorization: `Bearer ${token}`, 'Content-Type': 'image/webp'},
      body: bytes
    }
  );
  const json = await res.json();
  if (!res.ok) {
    console.error('Asset upload failed:', JSON.stringify(json, null, 2));
    process.exit(1);
  }
  return json.document._id;
}

const seeds = readdirSync(dataDir)
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(join(dataDir, f), 'utf8')))
  .filter((s) => s.articles); // skip non-article seed files (e.g. page singletons)

// Upload the placeholder image if any article needs one (screenshots or a cover).
const hasImages = seeds.some((s) =>
  s.articles.some(
    (a) => a.cover || (Array.isArray(a.meta?.screenshots) && a.meta.screenshots.length)
  )
);
const assetId = hasImages ? await uploadPlaceholderImage() : null;
if (assetId) console.log(`Placeholder image asset: ${assetId}`);

const mutations = [];
for (const {category, articles} of seeds) {
  articles.forEach((art, i) => {
    mutations.push({createOrReplace: buildDoc(category, i, art, 'pt', assetId)});
    mutations.push({createOrReplace: buildDoc(category, i, art, 'en', assetId)});
  });
}

console.log(`Uploading ${mutations.length} documents (${mutations.length / 2} articles × 2 locales)…`);

const res = await fetch(
  `https://${projectId}.api.sanity.io/v${apiVersion}/data/mutate/${dataset}?returnIds=true`,
  {
    method: 'POST',
    headers: {'Content-Type': 'application/json', Authorization: `Bearer ${token}`},
    body: JSON.stringify({mutations})
  }
);

const json = await res.json();
if (!res.ok) {
  console.error('Mutation failed:', JSON.stringify(json, null, 2));
  process.exit(1);
}
console.log(`Done. ${json.results?.length ?? 0} documents written.`);
