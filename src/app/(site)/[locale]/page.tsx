import {use} from 'react';
import type {Metadata} from 'next';
import {setRequestLocale} from 'next-intl/server';
import {buildMetadata} from '@/lib/seo';
import {SITE_TITLE, SITE_DESCRIPTION, toLocale} from '@/lib/site';
import {Hero} from '@/components/Home/Hero';
import {HeroPhoto} from '@/components/Home/HeroPhoto';
import {ScrollAffordance} from '@/components/Home/ScrollAffordance';
import {WorldGateway} from '@/components/Home/WorldGateway';

type Props = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const {locale} = await params;
  const l = toLocale(locale);
  const meta = buildMetadata({locale: l, pathKey: '/', title: SITE_TITLE[l], description: SITE_DESCRIPTION[l]});
  // Home title already carries the brand → bypass the layout's "%s · voxlopes" template.
  return {...meta, title: {absolute: SITE_TITLE[l]}};
}

export default function HomePage({params}: Props) {
  const {locale} = use(params);
  setRequestLocale(locale);

  return (
    <>
      <Hero />
      {/* Mobile only: the hero drops the photo, so it appears as the next section. */}
      <section data-testid="mobile-photo" className="flex justify-center px-6 py-12 md:hidden">
        <HeroPhoto />
      </section>
      <WorldGateway />
      <ScrollAffordance />
    </>
  );
}
