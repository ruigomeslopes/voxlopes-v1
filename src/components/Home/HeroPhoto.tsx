import Image from 'next/image';
import {useTranslations} from 'next-intl';
import heroPhoto from '../../../public/rui-stadium.webp';

export function HeroPhoto() {
  const t = useTranslations('HomePage');
  return (
    <Image
      src={heroPhoto}
      alt={t('photoAlt')}
      priority
      placeholder="blur"
      data-testid="hero-photo"
      className="size-full object-cover"
    />
  );
}
