// Seed the cv + aboutPage singletons (per locale) and visitedPlace docs.
// Idempotent: deterministic _ids + createOrReplace.
// Usage: set -a; . ./.env.local; set +a; node scripts/seed-identity.mjs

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
const withKeys = (arr) => arr.map((o) => ({_key: key(), ...o}));
const read = (f) => JSON.parse(readFileSync(join(here, 'seed-data', f), 'utf8'));

const docs = [];

// CV — one doc per locale
const cv = read('cv.json');
for (const lang of ['pt', 'en']) {
  const d = cv[lang];
  docs.push({
    _id: `cv-${lang}`, _type: 'cv', language: lang,
    experience: withKeys(d.experience), education: withKeys(d.education),
    certificates: withKeys(d.certificates), skills: withKeys(d.skills),
    languages: withKeys(d.languages), awards: withKeys(d.awards),
    volunteering: withKeys(d.volunteering)
  });
}

// About — one doc per locale (narrative as a single block)
const about = read('about.json');
for (const lang of ['pt', 'en']) {
  const d = about[lang];
  docs.push({
    _id: `about-${lang}`, _type: 'aboutPage', language: lang,
    narrative: [{_type: 'block', _key: key(), style: 'normal', markDefs: [],
      children: [{_type: 'span', _key: key(), text: d.narrative, marks: []}]}],
    hobbies: d.hobbies.map((h) => ({_key: key(), _type: 'hobby', ...h}))
  });
}

const mutations = docs.map((doc) => ({createOrReplace: doc}));
const res = await fetch(
  `https://${projectId}.api.sanity.io/v${apiVersion}/data/mutate/${dataset}?returnIds=true`,
  {method: 'POST', headers: {'Content-Type': 'application/json', Authorization: `Bearer ${token}`},
   body: JSON.stringify({mutations})}
);
const json = await res.json();
if (!res.ok) {
  console.error('Seed failed:', JSON.stringify(json, null, 2));
  process.exit(1);
}
console.log(`Seeded ${json.results?.length ?? docs.length} identity docs.`);
