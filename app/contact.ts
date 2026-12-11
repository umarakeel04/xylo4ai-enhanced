export const CONTACT_EMAIL = 'xylo4ai@xyloinc.com';
export const CONTACT_SUBJECT = 'XYLO4AI website enquiry';
export const CONTACT_LIMITS = { name: 100, email: 254, message: 1500 };

export type ContactMessage = { name: string; email: string; message: string };
export type ContactDelivery = 'direct' | 'draft';

export function parseContactMessage(value: unknown): ContactMessage | null {
  if (!value || typeof value !== 'object') return null;
  const input = value as Partial<ContactMessage>;
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim() : '';
  const message = typeof input.message === 'string' ? input.message.trim() : '';

  if (!name || name.length > CONTACT_LIMITS.name || /[\r\n]/.test(name)) return null;
  if (email.length > CONTACT_LIMITS.email || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) return null;
  if (!message || message.length > CONTACT_LIMITS.message) return null;

  return { name, email, message };
}

export function formatContactMessage({ name, email, message }: ContactMessage) {
  return `Name: ${name}\nEmail: ${email}\n\n${message}`;
}

export function contactDraftUrl(details: ContactMessage) {
  const params = new URLSearchParams({
    subject: CONTACT_SUBJECT,
    body: formatContactMessage(details).replace(/\r?\n/g, '\r\n'),
  });
  return `mailto:${CONTACT_EMAIL}?${params.toString().replace(/\+/g, '%20')}`;
}
