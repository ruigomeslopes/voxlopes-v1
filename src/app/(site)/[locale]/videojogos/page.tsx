// src/app/(site)/[locale]/videojogos/page.tsx
import {VideojogosPage, generateVideojogosMetadata} from '@/components/Videojogos/VideojogosPage';

type Props = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: Props) {
  const {locale} = await params;
  return generateVideojogosMetadata(locale);
}

export default async function Page({params}: Props) {
  const {locale} = await params;
  return <VideojogosPage locale={locale} />;
}
