// src/app/(site)/[locale]/viagens/page.tsx
import {ViagensPage, generateViagensMetadata} from '@/components/Viagens/ViagensPage';

type Props = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: Props) {
  const {locale} = await params;
  return generateViagensMetadata(locale);
}

export default async function Page({params}: Props) {
  const {locale} = await params;
  return <ViagensPage locale={locale} />;
}
