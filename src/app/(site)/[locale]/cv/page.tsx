import {CvPage, generateCvMetadata} from '@/components/Cv/CvPage';

type Props = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: Props) {
  const {locale} = await params;
  return generateCvMetadata(locale);
}

export default async function Page({params}: Props) {
  const {locale} = await params;
  return <CvPage locale={locale} />;
}
