import {setRequestLocale, getTranslations} from 'next-intl/server';
import {sanityFetch} from '@/sanity/live';
import {buildMetadata} from '@/lib/seo';
import {toLocale} from '@/lib/site';
import {CV_QUERY} from '@/sanity/queries';
import {DownloadButton} from './DownloadButton';
import {CvTimeline} from './CvTimeline';
import {CategoryBlock} from './CategoryBlock';

export async function CvPage({locale}: {locale: string}) {
  setRequestLocale(locale);
  const {data} = await sanityFetch({query: CV_QUERY, params: {locale}});
  // GROQ result without codegen; cast to any to read fields.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cv = (data ?? {}) as any;
  const t = await getTranslations('Cv');

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <header className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 font-mono-hud text-xs uppercase tracking-[0.2em] text-text-muted">{t('kicker')}</p>
          <h1 className="font-display text-4xl text-text">{t('title')}</h1>
        </div>
        <DownloadButton url={cv.pdfUrl} label={t('download')} />
      </header>

      <CvTimeline title={t('experience')} entries={cv.experience ?? []}
        renderHeading={(e) => `${e.role} · ${e.company}`} presentLabel={t('present')} />
      <CvTimeline title={t('education')} entries={cv.education ?? []}
        renderHeading={(e) => `${e.course} · ${e.institution}`} presentLabel={t('present')} />

      {!!cv.skills?.length && (
        <CategoryBlock title={t('skills')}>
          <ul className="flex flex-wrap gap-2">
            {cv.skills.map((s: {label: string}, i: number) => (
              <li key={i} className="rounded-full border border-border bg-surface-2 px-3 py-1 text-sm text-text">{s.label}</li>
            ))}
          </ul>
        </CategoryBlock>
      )}

      {!!cv.languages?.length && (
        <CategoryBlock title={t('languages')}>
          <ul className="flex flex-col gap-1 text-sm text-text">
            {cv.languages.map((l: {name: string; level: string}, i: number) => (
              <li key={i}>{l.name} — <span className="text-text-muted">{l.level}</span></li>
            ))}
          </ul>
        </CategoryBlock>
      )}

      {!!cv.certificates?.length && (
        <CategoryBlock title={t('certificates')}>
          <ul className="flex flex-col gap-1 text-sm text-text">
            {cv.certificates.map((c: {name: string; issuer?: string; year?: string}, i: number) => (
              <li key={i}>{c.name}{c.issuer ? ` · ${c.issuer}` : ''}{c.year ? ` (${c.year})` : ''}</li>
            ))}
          </ul>
        </CategoryBlock>
      )}

      {!!cv.awards?.length && (
        <CategoryBlock title={t('awards')}>
          <ul className="flex flex-col gap-1 text-sm text-text">
            {cv.awards.map((a: {name: string; year?: string}, i: number) => (
              <li key={i}>{a.name}{a.year ? ` (${a.year})` : ''}</li>
            ))}
          </ul>
        </CategoryBlock>
      )}

      {!!cv.volunteering?.length && (
        <CategoryBlock title={t('volunteering')}>
          <ul className="flex flex-col gap-1 text-sm text-text">
            {cv.volunteering.map((v: {org: string; role?: string}, i: number) => (
              <li key={i}>{v.org}{v.role ? ` · ${v.role}` : ''}</li>
            ))}
          </ul>
        </CategoryBlock>
      )}

      {cv.pdfUrl && (
        <div className="mt-12 md:hidden">
          <DownloadButton url={cv.pdfUrl} label={t('download')} />
        </div>
      )}
    </div>
  );
}

export async function generateCvMetadata(locale: string) {
  const t = await getTranslations({locale, namespace: 'Cv'});
  const {data} = await sanityFetch({query: CV_QUERY, params: {locale}});
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const d = data as any;
  const l = toLocale(locale);
  return buildMetadata({
    locale: l, pathKey: '/cv', theme: 'default',
    title: d?.seoTitle ?? t('title'),
    description: d?.seoDescription ?? t('description'),
    ogImage: d?.seoImage ?? undefined
  });
}
