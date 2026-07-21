'use client';

import {useState, useRef, useEffect} from 'react';
import {useTranslations} from 'next-intl';
import {validateContact, type ContactField} from './validate';

type Status = 'idle' | 'submitting' | 'success' | 'error';

type Props = {
  onClose: () => void;
};

export function ContactForm({onClose}: Props) {
  const t = useTranslations('Contact');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [company, setCompany] = useState(''); // honeypot
  const [errors, setErrors] = useState<Partial<Record<ContactField, string>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const closeTimer = useRef<number | undefined>(undefined);
  const successRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (status === 'success') successRef.current?.focus();
  }, [status]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = validateContact({name, email, message});
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setStatus('submitting');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({name, email, message, company})
      });
      if (!res.ok) throw new Error('request failed');
      setStatus('success');
      closeTimer.current = window.setTimeout(onClose, 2000);
    } catch {
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <p
        ref={successRef}
        tabIndex={-1}
        data-testid="contact-success"
        className="text-sm text-text focus:outline-none"
        role="status"
      >
        {t('successMessage')}
      </p>
    );
  }

  const fieldError = (field: ContactField) =>
    errors[field] ? t(`errors.${field}.${errors[field]}`) : null;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3" noValidate>
      {status === 'error' && (
        <p data-testid="contact-error" role="alert" className="rounded-lg bg-error/10 px-3 py-2 text-sm text-error">
          {t('errorMessage')}
        </p>
      )}

      <label className="flex flex-col gap-1 text-sm">
        <span className="text-text-muted">{t('nameLabel')}</span>
        <input
          type="text"
          data-testid="contact-name"
          required
          aria-required="true"
          aria-invalid={!!fieldError('name')}
          aria-describedby={fieldError('name') ? 'name-error' : undefined}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t('namePlaceholder')}
          className="rounded-xl border border-border bg-surface px-3 py-2 text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        />
        {fieldError('name') && (
          <span id="name-error" className="text-xs text-error">
            {fieldError('name')}
          </span>
        )}
      </label>

      <label className="flex flex-col gap-1 text-sm">
        <span className="text-text-muted">{t('emailLabel')}</span>
        <input
          type="email"
          data-testid="contact-email"
          required
          aria-required="true"
          aria-invalid={!!fieldError('email')}
          aria-describedby={fieldError('email') ? 'email-error' : undefined}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t('emailPlaceholder')}
          className="rounded-xl border border-border bg-surface px-3 py-2 text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        />
        {fieldError('email') && (
          <span id="email-error" className="text-xs text-error">
            {fieldError('email')}
          </span>
        )}
      </label>

      <label className="flex flex-col gap-1 text-sm">
        <span className="text-text-muted">{t('messageLabel')}</span>
        <textarea
          data-testid="contact-message"
          required
          aria-required="true"
          aria-invalid={!!fieldError('message')}
          aria-describedby={fieldError('message') ? 'message-error' : undefined}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={t('messagePlaceholder')}
          rows={4}
          className="resize-y rounded-xl border border-border bg-surface px-3 py-2 text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        />
        {fieldError('message') && (
          <span id="message-error" className="text-xs text-error">
            {fieldError('message')}
          </span>
        )}
      </label>

      {/* Honeypot — hidden from humans, catches bots. */}
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        className="absolute left-[-9999px] h-0 w-0 opacity-0"
      />

      <div className="mt-1 flex gap-2">
        <button
          type="submit"
          data-testid="contact-send"
          disabled={status === 'submitting'}
          className="flex-1 rounded-xl bg-accent px-4 py-2 text-sm font-medium text-on-accent transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {status === 'submitting' ? t('sending') : t('send')}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-border px-4 py-2 text-sm text-text-muted transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {t('cancel')}
        </button>
      </div>
    </form>
  );
}
