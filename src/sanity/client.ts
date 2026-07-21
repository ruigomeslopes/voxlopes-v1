import {createClient} from 'next-sanity';

export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? 'placeholder',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production',
  apiVersion: '2026-05-19',
  // CDN-cached: this base client backs the direct build-time/runtime
  // client.fetch reads (generateStaticParams slug lists + sitemap) that don't
  // need live freshness and benefit from the CDN's caching + rate limits. The
  // live sanityFetch path overrides this to useCdn:false in src/sanity/live.ts.
  useCdn: true
});
