export type ContactInput = {
  name: string;
  email: string;
  message: string;
};

export type ContactField = 'name' | 'email' | 'message';

export type ValidationResult =
  | {valid: true}
  | {valid: false; errors: Partial<Record<ContactField, string>>};

// Pragmatic email check — not RFC-perfect, good enough to catch typos.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const LIMITS = {
  nameMax: 100,
  emailMax: 254,
  messageMin: 10,
  messageMax: 5000
} as const;

export function validateContact(input: ContactInput): ValidationResult {
  const errors: Partial<Record<ContactField, string>> = {};

  const name = input.name.trim();
  if (name.length === 0) errors.name = 'required';
  else if (name.length > LIMITS.nameMax) errors.name = 'tooLong';

  const email = input.email.trim();
  if (email.length === 0) errors.email = 'required';
  else if (email.length > LIMITS.emailMax || !EMAIL_RE.test(email)) errors.email = 'invalid';

  const message = input.message.trim();
  if (message.length < LIMITS.messageMin) errors.message = 'tooShort';
  else if (message.length > LIMITS.messageMax) errors.message = 'tooLong';

  return Object.keys(errors).length === 0 ? {valid: true} : {valid: false, errors};
}
