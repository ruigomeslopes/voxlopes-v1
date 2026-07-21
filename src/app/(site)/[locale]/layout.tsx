import type {Metadata} from 'next';
import {NextIntlClientProvider, hasLocale} from 'next-intl';
import {getMessages, getTranslations, setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {Fraunces, Inter, Space_Grotesk} from 'next/font/google';
import {routing} from '@/i18n/routing';
import {ThemeProvider} from '@/components/ThemeProvider';
import {Dock} from '@/components/Dock/Dock';
import {Footer} from '@/components/ui/Footer';
import {SanityLive} from '@/sanity/live';
import {Analytics} from '@vercel/analytics/next';
import {BackToTop} from '@/components/ui/BackToTop';
import {ACCENTS, ACCENT_STORAGE_KEY} from '@/components/Settings/accent';
import {SITE_URL, SITE_NAME, SITE_TITLE, SITE_DESCRIPTION, toLocale} from '@/lib/site';
import {ogImageUrl} from '@/lib/seo';
import '../../globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
  axes: ['opsz'],
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

type Props = {
  children: React.ReactNode;
  params: Promise<{locale: string}>;
};

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const {locale} = await params;
  const l = toLocale(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: {default: SITE_TITLE[l], template: `%s · ${SITE_NAME}`},
    description: SITE_DESCRIPTION[l],
    applicationName: SITE_NAME,
    robots: {index: true, follow: true},
    openGraph: {
      type: 'website', siteName: SITE_NAME, locale: l, title: SITE_TITLE[l],
      description: SITE_DESCRIPTION[l], url: SITE_URL,
      images: [{url: ogImageUrl(SITE_NAME, 'default'), width: 1200, height: 630}]
    },
    twitter: {card: 'summary_large_image', title: SITE_TITLE[l], description: SITE_DESCRIPTION[l]}
  };
}

export default async function LocaleLayout({children, params}: Props) {
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const messages = await getMessages();
  const t = await getTranslations('Dock');

  return (
    <html
      lang={locale}
      className={`${fraunces.variable} ${inter.variable} ${spaceGrotesk.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Pre-hydration: restore the accent before paint (no flash). The benign
            React inline-script warning is suppressed in ThemeProvider. */}
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var a=localStorage.getItem(${JSON.stringify(ACCENT_STORAGE_KEY)});if(a&&${JSON.stringify(ACCENTS)}.indexOf(a)>-1){document.documentElement.dataset.accent=a;}}catch(e){}})();`
          }}
        />
      </head>
      {/* suppressHydrationWarning: browser extensions (ColorZilla's
          cz-shortcut-listen, Scribe, etc.) mutate <body> before hydration. */}
      <body suppressHydrationWarning>
        <a href="#main-content" className="skip-link">
          {t('skipToContent')}
        </a>
        <ThemeProvider>
          <NextIntlClientProvider messages={messages}>
            <main id="main-content" tabIndex={-1}>
              {children}
            </main>
            <Dock />
            <Footer />
            <BackToTop />
            <SanityLive />
            <Analytics />
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
