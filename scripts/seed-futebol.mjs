// scripts/seed-futebol.mjs
// Seed stadiumVisit docs + the futebolPage singleton (per locale). Idempotent.
// Usage: set -a; . ./.env.local; set +a; node scripts/seed-futebol.mjs
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
const token = process.env.SANITY_API_WRITE_TOKEN;
const apiVersion = '2026-05-19';

if (!projectId || !token) {
  console.error('Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_API_WRITE_TOKEN.');
  process.exit(1);
}

const key = () => randomUUID().slice(0, 12);
const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const visits = JSON.parse(readFileSync(join(here, 'seed-data', 'stadium-visits.json'), 'utf8'));
const pageData = JSON.parse(readFileSync(join(here, 'seed-data', 'futebol-page.json'), 'utf8'));

// Upload the placeholder once (Sanity de-dupes by content hash) only if some
// visit declares photos; swap the "SHOT" placeholders for image references.
async function uploadPlaceholderImage() {
  const filePath = join(here, '..', 'public', 'rui-stadium.webp');
  const bytes = readFileSync(filePath);
  const r = await fetch(
    `https://${projectId}.api.sanity.io/v${apiVersion}/assets/images/${dataset}`,
    {method: 'POST', headers: {Authorization: `Bearer ${token}`, 'Content-Type': 'image/webp'}, body: bytes}
  );
  const j = await r.json();
  if (!r.ok) { console.error('Asset upload failed:', JSON.stringify(j, null, 2)); process.exit(1); }
  return j.document._id;
}

const needsAsset = visits.some((v) => Array.isArray(v.photos) && v.photos.length);
const assetId = needsAsset ? await uploadPlaceholderImage() : null;
if (assetId) console.log(`Placeholder image asset: ${assetId}`);

const visitDocs = visits.map((v) => {
  const {photos, ...rest} = v;
  const doc = {_id: `stadiumVisit-${slugify(v.stadium)}`, _type: 'stadiumVisit', ...rest};
  if (Array.isArray(photos) && assetId) {
    doc.photos = photos.map(() => ({
      _type: 'image', _key: key(),
      asset: {_type: 'reference', _ref: assetId},
      alt: `${v.stadium} — ${v.club}`, caption: 'Seeded placeholder'
    }));
  }
  return doc;
});

const pageDocs = ['pt', 'en'].map((lang) => ({
  _id: `futebolPage-${lang}`, _type: 'futebolPage', language: lang,
  heading: pageData[lang].heading,
  intro: [{_type: 'block', _key: key(), style: 'normal', markDefs: [],
    children: [{_type: 'span', _key: key(), text: pageData[lang].intro, marks: []}]}],
  tagline: pageData[lang].tagline
}));

const docs = [...visitDocs, ...pageDocs];

const res = await fetch(
  `https://${projectId}.api.sanity.io/v${apiVersion}/data/mutate/${dataset}?returnIds=true`,
  {method: 'POST', headers: {'Content-Type': 'application/json', Authorization: `Bearer ${token}`},
   body: JSON.stringify({mutations: docs.map((doc) => ({createOrReplace: doc}))})}
);
const json = await res.json();
if (!res.ok) {
  console.error('Seed failed:', JSON.stringify(json, null, 2));
  process.exit(1);
}
console.log(`Seeded ${json.results?.length ?? docs.length} futebol docs (${visitDocs.length} visits + ${pageDocs.length} page).`);
