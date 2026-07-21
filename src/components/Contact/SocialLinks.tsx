'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {Check, Copy, Mail} from 'lucide-react';
import {DISPLAY_EMAIL, SOCIAL_LINKS} from './contact-links';

export function SocialLinks() {
  const t = useTranslations('Contact');
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(DISPLAY_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked — the mailto link below is the fallback.
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <span className="text-xs font-medium text-text-muted">{t('socialsLabel')}</span>
      <ul className="flex flex-col gap-2">
        {SOCIAL_LINKS.map(({id, icon: Icon, labelKey, href}) => (
          <li key={id}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`social-${id}`}
              className="flex items-center gap-3 rounded-xl px-2 py-1.5 text-sm text-text-muted transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Icon className="size-5" aria-hidden />
              {t(`socials.${labelKey}`)}
            </a>
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-2 rounded-xl border border-border p-2">
        <Mail className="size-5 text-text-muted" aria-hidden />
        <a
          href={`mailto:${DISPLAY_EMAIL}`}
          className="flex-1 truncate text-sm text-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {DISPLAY_EMAIL}
        </a>
        <button
          type="button"
          data-testid="copy-email"
          aria-label={t('copyEmail')}
          title={copied ? t('copied') : t('copyEmail')}
          onClick={copyEmail}
          className="flex size-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
        </button>
      </div>
      <span aria-live="polite" className="sr-only">
        {copied ? t('copied') : ''}
      </span>
    </div>
  );
}
