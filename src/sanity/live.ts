import {defineLive} from 'next-sanity/live';
import {client} from './client';

const token = process.env.SANITY_API_READ_TOKEN;

// useCdn:false so sanityFetch revalidates reliably — with the CDN, the live
// SSE stream fails to invalidate stale results when content changes off-page
// (a book grid stuck at its first-render count until the fetch-cache is
// cleared). Scoped to the live client only; the base client keeps the CDN.
export const {sanityFetch, SanityLive} = defineLive({
  client: client.withConfig({useCdn: false}),
  serverToken: token,
  browserToken: token
});
