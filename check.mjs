import { createClient } from 'next-sanity';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: '2024-01-01',
  useCdn: false,
  token: process.env.SANITY_API_READ_TOKEN
});

async function run() {
  const books = await client.fetch(`*[_type == "article" && category == "livros"]{ _id, title, language, "status": bookMeta.status }`);
  console.log(JSON.stringify(books, null, 2));
}
run().catch(console.error);
