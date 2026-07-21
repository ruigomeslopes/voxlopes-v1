import {AboutPage, generateAboutMetadata} from '@/components/About/AboutPage';

type Props = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: Props) {
  const {locale} = await params;
  return generateAboutMetadata(locale);
}

export default async function Page({params}: Props) {
  const {locale} = await params;
  return <AboutPage locale={locale} />;
}
