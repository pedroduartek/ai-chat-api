import MailComposer from 'nodemailer/lib/mail-composer';
import type { Env } from './env';
import { sendSmtp } from './smtp';

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const SITE_HOSTNAMES = ['pedroduartek.com', 'www.pedroduartek.com'];
const MAX_URLS = 2;

export interface ContactEmail {
  name: string;
  email: string;
  subject: string;
  message: string;
  source: 'contact form' | 'terminal';
  turnstileToken: string;
}

export function validateEmail(body: unknown): { email: ContactEmail } | { error: string } {
  if (!body || typeof body !== 'object') return { error: 'request body required' };
  const input = body as Record<string, unknown>;
  const text = (key: string) => (typeof input[key] === 'string' ? (input[key] as string).trim() : '');
  const name = text('name');
  const email = text('email');
  const subject = text('subject');
  const message = text('message');
  const source = text('source').toLowerCase() || 'contact form';
  const turnstileToken = text('turnstileToken');

  if (text('company')) return { error: 'Unexpected field.' };
  if (name.length < 2 || name.length > 100) return { error: 'Name must be between 2 and 100 characters.' };
  if (email.length > 254 || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) return { error: 'Email is not valid.' };
  if (subject.length < 3 || subject.length > 160) return { error: 'Subject must be between 3 and 160 characters.' };
  if (message.length < 10 || message.length > 4000) return { error: 'Message must be between 10 and 4000 characters.' };
  if (/[\r\n]/.test(name)) return { error: 'Name must be a single line.' };
  if (/[\r\n]/.test(subject)) return { error: 'Subject must be a single line.' };
  for (const [label, value] of [['Name', name], ['Subject', subject], ['Message', message]] as const) {
    if (/<[^>]+>/.test(value)) return { error: `${label} cannot contain HTML.` };
  }
  if (source !== 'contact form' && source !== 'terminal') return { error: 'Unsupported source.' };
  if ((`${subject}\n${message}`.match(/https?:\/\/|www\./gi) ?? []).length > MAX_URLS)
    return { error: 'Please remove extra links from your message.' };
  if (turnstileToken.length > 2048) return { error: 'Spam verification failed. Please try again.' };

  return { email: { name, email, subject, message, source, turnstileToken } };
}

export type TurnstileResult = { ok: true } | { ok: false; status: 400 | 503; error: string; reason: string };

export async function verifyTurnstile(env: Env, email: ContactEmail, ip: string): Promise<TurnstileResult> {
  const reject = (error: string, reason: string): TurnstileResult => ({ ok: false, status: 400, error, reason });
  if (!email.turnstileToken) return reject('Complete the spam check before sending your message.', 'missing-token');

  let result: { success: boolean; action?: string; hostname?: string; 'error-codes'?: string[] };
  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: 'POST',
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: email.turnstileToken, remoteip: ip }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`siteverify returned ${response.status}`);
    result = await response.json();
  } catch (error) {
    return {
      ok: false,
      status: 503,
      error: 'Spam verification is temporarily unavailable. Please try again in a moment.',
      reason: String(error),
    };
  }

  if (!result.success) return reject('Spam verification failed. Please try again.', (result['error-codes'] ?? []).join(', '));
  if (result.action !== (email.source === 'terminal' ? 'terminal_email' : 'contact_form'))
    return reject('Spam verification failed. Please refresh the page and try again.', 'action-mismatch');
  if (!SITE_HOSTNAMES.includes(result.hostname?.toLowerCase() ?? ''))
    return reject('Spam verification failed. Please refresh the page and try again.', 'hostname-mismatch');
  return { ok: true };
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function buildMail(env: Env, { name, email, subject, message, source }: ContactEmail) {
  const h = { name: escapeHtml(name), email: escapeHtml(email), subject: escapeHtml(subject), message: escapeHtml(message) };
  return {
    from: env.EMAIL_FROM,
    to: env.EMAIL_TO,
    replyTo: { name, address: email },
    subject,
    text: `New message from pedroduartek.com ${source}\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`,
    html: [
      `<p>New message from pedroduartek.com ${source}</p>`,
      `<p><strong>Name:</strong> ${h.name}<br/><strong>Email:</strong> ${h.email}</p>`,
      `<p><strong>Subject:</strong> ${h.subject}</p>`,
      '<p><strong>Message:</strong></p>',
      `<p>${h.message.replace(/\r?\n/g, '<br/>')}</p>`,
    ].join('\n'),
  };
}

export async function sendEmail(env: Env, email: ContactEmail): Promise<void> {
  const message = await new MailComposer(buildMail(env, email)).compile().build();
  await sendSmtp({ host: env.SMTP_HOST, user: env.SMTP_USER, pass: env.SMTP_KEY }, env.EMAIL_FROM, env.EMAIL_TO, message.toString('utf8'));
}
