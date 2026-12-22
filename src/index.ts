import { answer, ChatUnavailableError, FALLBACK, streamAnswer, validateMessage } from './chat';
import { sendEmail, validateEmail, verifyTurnstile } from './email';
import type { Env } from './env';
import { Logger } from './log';
import { clientKey, type Window } from './rateLimit';

export { WindowLimiter } from './rateLimit';

const ALLOWED_ORIGINS = ['https://pedroduartek.com', 'https://www.pedroduartek.com'];
// Keeps one visitor from using up the free daily allocation of Workers AI.
const CHAT_DAY: Window = { name: 'chat-day', limit: 100, seconds: 86_400 };
const CHAT_LIMITS: Window[] = [{ name: 'chat', limit: 12, seconds: 60 }, CHAT_DAY];
const STREAM_LIMITS: Window[] = [{ name: 'stream', limit: 4, seconds: 60 }, CHAT_DAY];
const EMAIL_LIMITS: Window[] = [{ name: 'email', limit: 3, seconds: 3600 }];

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Content-Security-Policy': "default-src 'none'",
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=31536000',
};

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly headers: Record<string, string> = {},
  ) {
    super(message);
  }
}

const tooManyRequests = (retryAfter: number) =>
  new HttpError(429, 'Too many requests. Please slow down and try again later.', { 'Retry-After': String(retryAfter) });

async function limit(env: Env, ip: string, windows: Window[]): Promise<void> {
  const take = () => env.WINDOW_LIMIT.getByName(clientKey(ip)).take(windows);
  // A deploy restarts the counter object, which fails the call in progress once.
  const wait = await take().catch(take);
  if (wait > 0) throw tooManyRequests(wait);
}

async function readJson(request: Request, maxBytes: number): Promise<unknown> {
  if (!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))
    throw new HttpError(415, 'Content-Type must be application/json.');
  if (Number(request.headers.get('Content-Length') ?? 0) > maxBytes) throw new HttpError(413, 'Request is too large.');
  const body = await request.arrayBuffer();
  if (body.byteLength > maxBytes) throw new HttpError(413, 'Request is too large.');
  try {
    return JSON.parse(new TextDecoder().decode(body));
  } catch {
    throw new HttpError(400, 'request body must be valid JSON');
  }
}

async function handleChat(request: Request, env: Env, ctx: ExecutionContext, log: Logger, ip: string, stream: boolean): Promise<Response> {
  await limit(env, ip, stream ? STREAM_LIMITS : CHAT_LIMITS);
  const body = (await readJson(request, 8 * 1024)) as { message?: unknown } | null;
  const valid = validateMessage(body?.message);
  if ('error' in valid) throw new HttpError(400, valid.error);

  const started = Date.now();
  const fields = { ChatMode: stream ? 'stream' : 'sync', ClientIp: ip, Question: valid.message };
  try {
    if (stream) {
      let finished = () => {};
      const done = new Promise<void>((resolve) => (finished = resolve));
      const events = await streamAnswer(env, valid.message, (characters) => {
        log.write('info', 'Streaming chat request completed', { ...fields, DurationMs: Date.now() - started, StreamedCharacterCount: characters });
        finished();
      });
      ctx.waitUntil(Promise.race([done, scheduler.wait(25_000)]).then(() => log.flush()));
      return new Response(events, { headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' } });
    }
    const text = await answer(env, valid.message);
    log.write('info', 'Chat request completed', { ...fields, Answer: text, DurationMs: Date.now() - started, IsFallback: text === FALLBACK });
    return Response.json({ answer: text });
  } catch (error) {
    if (!(error instanceof ChatUnavailableError)) throw error;
    log.write('error', 'Chat request failed', { ...fields, QuotaExceeded: error.quotaExceeded, Error: String(error.cause) });
    throw new HttpError(
      503,
      error.quotaExceeded
        ? 'The chat has reached its daily limit. Please come back tomorrow, or use the contact page.'
        : 'The chat is unavailable right now. Please try again in a moment.',
    );
  }
}

async function handleEmail(request: Request, env: Env, log: Logger, ip: string): Promise<Response> {
  await limit(env, ip, EMAIL_LIMITS);
  const valid = validateEmail(await readJson(request, 16 * 1024));
  if ('error' in valid) throw new HttpError(400, valid.error);
  const { email } = valid;

  const check = await verifyTurnstile(env, email, ip);
  if (!check.ok) {
    log.write('warning', 'Turnstile verification failed for email request', { ClientIp: ip, FailureReason: check.reason });
    throw new HttpError(check.status, check.error);
  }
  try {
    await sendEmail(env, email);
  } catch (error) {
    log.write('error', 'SMTP send failed', { Source: email.source, Error: String(error) });
    throw new HttpError(500, 'Failed to send email');
  }
  log.write('info', 'Email request accepted', { Source: email.source, BodyLength: email.message.length });
  return new Response(null, { status: 202 });
}

async function route(request: Request, env: Env, ctx: ExecutionContext, log: Logger, ip: string): Promise<Response> {
  const { pathname } = new URL(request.url);
  if (!(await env.ALL_LIMIT.limit({ key: clientKey(ip) })).success) throw tooManyRequests(60);

  const methods: Record<string, string> = {
    '/': 'GET',
    '/robots.txt': 'GET',
    '/health': 'GET',
    '/chat': 'POST',
    '/chat/stream': 'POST',
    '/email': 'POST',
  };
  const allowed = methods[pathname];
  if (!allowed) throw new HttpError(404, 'Not found');
  if (request.method !== allowed && !(allowed === 'GET' && request.method === 'HEAD'))
    throw new HttpError(405, 'Method not allowed', { Allow: allowed });

  switch (pathname) {
    case '/':
      return Response.json({ service: 'ai-chat-api', status: 'ok', health: '/health' });
    case '/robots.txt':
      return new Response('User-agent: *\nDisallow: /\n');
    case '/health':
      return Response.json({ status: 'ok' });
    case '/email':
      return handleEmail(request, env, log, ip);
    default:
      return handleChat(request, env, ctx, log, ip, pathname === '/chat/stream');
  }
}

function withHeaders(request: Request, response: Response): Response {
  const result = new Response(response.body, response);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) result.headers.set(name, value);
  result.headers.append('Vary', 'Origin');
  const origin = request.headers.get('Origin');
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    result.headers.set('Access-Control-Allow-Origin', origin);
    result.headers.set('Access-Control-Allow-Credentials', 'true');
    if (request.method === 'OPTIONS') {
      result.headers.set('Access-Control-Allow-Methods', 'GET, POST');
      result.headers.set('Access-Control-Allow-Headers', 'Content-Type');
      result.headers.set('Access-Control-Max-Age', '3600');
    }
  }
  return result;
}

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const url = new URL(request.url);
    if (url.protocol === 'http:' && url.hostname === 'api.pedroduartek.com') {
      url.protocol = 'https:';
      return Response.redirect(url.href, 308);
    }
    if (request.method === 'OPTIONS') return withHeaders(request, new Response(null, { status: 204 }));

    const log = new Logger(env);
    const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
    let response: Response;
    try {
      response = await route(request, env, ctx, log, ip);
    } catch (error) {
      const known = error instanceof HttpError;
      const status = known ? error.status : 500;
      const path = url.pathname;
      if (known) log.write('warning', 'Request rejected', { ClientIp: ip, RequestPath: path, StatusCode: status, Reason: error.message });
      else log.write('error', 'Unhandled error', { ClientIp: ip, RequestPath: path, Error: error instanceof Error ? (error.stack ?? error.message) : String(error) });
      response = Response.json(
        { error: known ? error.message : 'An unexpected error occurred. Please try again later.' },
        { status, headers: known ? error.headers : {} },
      );
    }
    ctx.waitUntil(log.flush());
    return withHeaders(request, response);
  },
} satisfies ExportedHandler<Env>;
