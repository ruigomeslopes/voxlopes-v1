import Image from 'next/image';
import {useTranslations} from 'next-intl';
import heroPhoto from '../../../public/rui-stadium.webp';
import {Spotlight} from '@/components/ui/Spotlight';

export function HeroPhoto() {
  const t = useTranslations('HomePage');
  return (
    <Spotlight className="mx-auto w-full max-w-md">
      <Image
        src={heroPhoto}
        alt={t('photoAlt')}
        priority
        placeholder="blur"
        data-testid="hero-photo"
        className="aspect-square w-full rounded-2xl object-cover"
      />
    </Spotlight>
  );
}
