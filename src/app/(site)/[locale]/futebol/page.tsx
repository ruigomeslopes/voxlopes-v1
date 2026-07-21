// src/app/(site)/[locale]/futebol/page.tsx
import {FutebolPage, generateFutebolMetadata} from '@/components/Futebol/FutebolPage';

type Props = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: Props) {
  const {locale} = await params;
  return generateFutebolMetadata(locale);
}

export default async function Page({params}: Props) {
  const {locale} = await params;
  return <FutebolPage locale={locale} />;
}
