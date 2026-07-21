import {LivrosPage, generateLivrosMetadata} from '@/components/Livros/LivrosPage';

type Props = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: Props) {
  const {locale} = await params;
  return generateLivrosMetadata(locale);
}

export default async function Page({params}: Props) {
  const {locale} = await params;
  return <LivrosPage locale={locale} />;
}
