import {defineQuery} from 'next-sanity';

// One published article for a given category + slug + locale.
export const ARTICLE_BY_SLUG = defineQuery(`
  *[_type == "article"
    && category == $category
    && slug.current == $slug
    && language == $locale][0]{
    _id, title, excerpt, category, publishedAt, language,
    "slug": slug.current,
    coverImage{..., "lqip": asset->metadata.lqip}, body,
    footballMeta, bookMeta, gameMeta, travelMeta,
    "seoTitle": coalesce(seo.metaTitle, title),
    "seoDescription": coalesce(seo.metaDescription, excerpt),
    "seoImage": coalesce(seo.ogImage.asset->url, coverImage.asset->url)
  }
`);

// Article cards for the grid, filtered by locale + optional category + optional
// sub-filter status. category/status are null when absent (no filter).
export const ARTICLES_LIST = defineQuery(`
  *[_type == "article" && language == $locale
    && ($category == null || category == $category)
    && ($status == null || (
         (category == "livros" && bookMeta.status == $status) ||
         (category == "videojogos" && gameMeta.status == $status) ||
         (category == "viagens" && travelMeta.status == $status) ||
         (category == "futebol" && footballMeta.subtype == $status)
       ))
  ] | order(publishedAt desc){
    _id, title, "slug": slug.current, excerpt, category, publishedAt, coverImage{..., "lqip": asset->metadata.lqip},
    "bookRating": bookMeta.rating,
    "author": bookMeta.author
  }
`);

// Published article slugs for a category + locale — for generateStaticParams.
export const ARTICLE_SLUGS = defineQuery(`
  *[_type == "article" && category == $category && language == $locale].slug.current
`);

// The CV singleton for a locale, with a resolved PDF download URL.
export const CV_QUERY = defineQuery(`
  *[_type == "cv" && language == $locale][0]{
    "pdfUrl": pdfFile.asset->url,
    experience[]{company, role, start, end, description},
    education[]{institution, course, start, end, description},
    certificates[]{name, issuer, year},
    skills[]{label, group},
    languages[]{name, level},
    awards[]{name, year, description},
    volunteering[]{org, role, start, end, description},
    "seoTitle": seo.metaTitle, "seoDescription": seo.metaDescription, "seoImage": seo.ogImage.asset->url
  }
`);

// The about singleton for a locale.
export const ABOUT_QUERY = defineQuery(`
  *[_type == "aboutPage" && language == $locale][0]{
    portrait, narrative, hobbies[]{label, icon},
    "seoTitle": seo.metaTitle, "seoDescription": seo.metaDescription, "seoImage": seo.ogImage.asset->url
  }
`);

// All visited/wishlist places (locale-neutral), visited first then most-recent.
export const VISITED_PLACES_QUERY = defineQuery(`
  *[_type == "visitedPlace"]{
    name, country, lat, lng, status, year, visitedDate, continent, rating, highlight, blurb,
    "photos": photos[]{..., "lqip": asset->metadata.lqip},
    "sortRank": select(status == "visited" => 0, 1)
  } | order(sortRank asc, coalesce(visitedDate, "1900-01-01") desc, coalesce(year, 0) desc){
    name, country, lat, lng, status, year, visitedDate, continent, rating, highlight, blurb, photos
  }
`);

// The books-page singleton for a locale.
export const LIVROS_PAGE_QUERY = defineQuery(`
  *[_type == "livrosPage" && language == $locale][0]{heading, intro, lampPrompt, "seoTitle": seo.metaTitle, "seoDescription": seo.metaDescription, "seoImage": seo.ogImage.asset->url}
`);

// Book counts per status for a locale (one article per book per locale).
export const BOOK_STATS_QUERY = defineQuery(`{
  "read": count(*[_type == "article" && category == "livros" && language == $locale && bookMeta.status == "read"]),
  "reading": count(*[_type == "article" && category == "livros" && language == $locale && bookMeta.status == "reading"]),
  "wishlist": count(*[_type == "article" && category == "livros" && language == $locale && bookMeta.status == "wishlist"])
}`);

// Currently-reading books for the spotlight.
export const CURRENT_READS_QUERY = defineQuery(`
  *[_type == "article" && category == "livros" && language == $locale && bookMeta.status == "reading"]
  | order(publishedAt desc){
    "slug": slug.current, title, coverImage{..., "lqip": asset->metadata.lqip},
    "author": bookMeta.author, "rating": bookMeta.rating, "status": bookMeta.status,
    "pages": bookMeta.pages, "currentPage": bookMeta.currentPage,
    "quote": bookMeta.quote, "genre": bookMeta.genre
  }
`);

// Wishlist books — fallback spotlight when nothing is being read.
export const WISHLIST_SPOTLIGHT_QUERY = defineQuery(`
  *[_type == "article" && category == "livros" && language == $locale && bookMeta.status == "wishlist"]
  | order(publishedAt desc){
    "slug": slug.current, title, coverImage{..., "lqip": asset->metadata.lqip},
    "author": bookMeta.author, "rating": bookMeta.rating, "status": bookMeta.status,
    "genre": bookMeta.genre
  }
`);

// Read books, newest-finished first — feeds timeline + favourites + cover wall + pages odometer.
export const READ_TIMELINE_QUERY = defineQuery(`
  *[_type == "article" && category == "livros" && language == $locale && bookMeta.status == "read"]
  | order(coalesce(bookMeta.finishedDate, publishedAt) desc){
    "slug": slug.current, title, excerpt, coverImage{..., "lqip": asset->metadata.lqip}, publishedAt,
    "author": bookMeta.author, "rating": bookMeta.rating, "status": bookMeta.status,
    "pages": bookMeta.pages, "finishedDate": bookMeta.finishedDate,
    "favourite": bookMeta.favourite, "quote": bookMeta.quote, "genre": bookMeta.genre
  }
`);

// Top-5 favourite authors for "A Estante Dourada" — locale-neutral, no $locale param.
export const FAVOURITE_AUTHORS_QUERY = defineQuery(`
  *[_type == "favouriteAuthor"] | order(order asc){
    name, favouriteBookTitle, "photo": photo{..., "lqip": asset->metadata.lqip}
  }
`);

// The football-page singleton for a locale.
export const FUTEBOL_PAGE_QUERY = defineQuery(`
  *[_type == "futebolPage" && language == $locale][0]{heading, intro, tagline, "seoTitle": seo.metaTitle, "seoDescription": seo.metaDescription, "seoImage": seo.ogImage.asset->url}
`);

// All stadium visits (locale-neutral), visited first then most-recent date.
export const STADIUM_VISITS_QUERY = defineQuery(`
  *[_type == "stadiumVisit"]{
    stadium, club, city, country, lat, lng, visitedAt, status,
    matchResult{home, away, homeScore, awayScore, competition},
    capacity, attendance, rating, highlight,
    "photos": photos[]{..., "lqip": asset->metadata.lqip},
    "sortRank": select(status == "visited" => 0, 1)
  } | order(sortRank asc, coalesce(visitedAt, "1900-01-01") desc){
    stadium, club, city, country, lat, lng, visitedAt, status,
    matchResult, capacity, attendance, rating, highlight, photos
  }
`);

// Recent football articles for a locale — the writings row.
export const FOOTBALL_ARTICLES_QUERY = defineQuery(`
  *[_type == "article" && category == "futebol" && language == $locale]
  | order(publishedAt desc)[0...6]{
    "slug": slug.current, title, excerpt, coverImage{..., "lqip": asset->metadata.lqip}
  }
`);

// The games-page singleton for a locale.
export const VIDEOJOGOS_PAGE_QUERY = defineQuery(`
  *[_type == "videojogosPage" && language == $locale][0]{heading, intro, tagline, "seoTitle": seo.metaTitle, "seoDescription": seo.metaDescription, "seoImage": seo.ogImage.asset->url}
`);

// All game articles for a locale, newest first — counters/spotlight/mosaic are
// derived in JS from this single list.
export const GAMES_QUERY = defineQuery(`
  *[_type == "article" && category == "videojogos" && language == $locale]
  | order(publishedAt desc){
    "slug": slug.current, title, coverImage{..., "lqip": asset->metadata.lqip}, publishedAt,
    "status": gameMeta.status, "rating": gameMeta.rating, "platforms": gameMeta.platforms,
    "completion": gameMeta.completion, "hallOfFame": gameMeta.hallOfFame, "hoursPlayed": gameMeta.hoursPlayed,
    "screenshots": gameMeta.screenshots[]{..., "lqip": asset->metadata.lqip}
  }
`);

// The travel-page singleton for a locale.
export const VIAGENS_PAGE_QUERY = defineQuery(`
  *[_type == "viagensPage" && language == $locale][0]{heading, intro, tagline, "seoTitle": seo.metaTitle, "seoDescription": seo.metaDescription, "seoImage": seo.ogImage.asset->url}
`);

// Published articles for the sitemap: slug, category, freshness.
export const SITEMAP_ARTICLES = defineQuery(`
  *[_type == "article" && defined(slug.current)]{
    "slug": slug.current, category, language, _updatedAt
  }
`);

// The home gateway's 4 world photos (locale-neutral, at most one document).
export const HOME_GATEWAY_QUERY = defineQuery(`
  *[_type == "homeGateway"][0]{
    futebolPhoto{..., "lqip": asset->metadata.lqip},
    livrosPhoto{..., "lqip": asset->metadata.lqip},
    videojogosPhoto{..., "lqip": asset->metadata.lqip},
    viagensPhoto{..., "lqip": asset->metadata.lqip}
  }
`);
