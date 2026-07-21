// scripts/seed-livros.mjs
// Seed the livrosPage singleton (per locale). Idempotent (deterministic _ids).
// Usage: set -a; . ./.env.local; set +a; node scripts/seed-livros.mjs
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
const data = JSON.parse(readFileSync(join(here, 'seed-data', 'livros-page.json'), 'utf8'));

const docs = ['pt', 'en'].map((lang) => ({
  _id: `livrosPage-${lang}`, _type: 'livrosPage', language: lang,
  heading: data[lang].heading,
  intro: [{_type: 'block', _key: key(), style: 'normal', markDefs: [],
    children: [{_type: 'span', _key: key(), text: data[lang].intro, marks: []}]}],
  lampPrompt: data[lang].lampPrompt
}));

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
console.log(`Seeded ${json.results?.length ?? docs.length} livrosPage docs.`);
