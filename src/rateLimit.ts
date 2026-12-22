import { DurableObject } from 'cloudflare:workers';
import type { Env } from './env';

export interface Window {
  name: string;
  limit: number;
  seconds: number;
}

/**
 * Exact fixed-window counters for one visitor. The rate limit binding is approximate
 * (bursts get through) and stops at 60 seconds, so it only backs up the global limit.
 */
export class WindowLimiter extends DurableObject<Env> {
  /** Counts one request in every window. Returns 0, or the seconds to wait when a window is full. */
  async take(windows: Window[]): Promise<number> {
    const { kv } = this.ctx.storage;
    const now = Date.now();
    const states = windows.map(({ name, limit, seconds }) => {
      const saved = kv.get<{ count: number; resetAt: number }>(name);
      const state = saved && saved.resetAt > now ? saved : { count: 0, resetAt: now + seconds * 1000 };
      return { name, limit, ...state };
    });
    const full = states.filter(({ count, limit }) => count >= limit);
    if (full.length > 0) return Math.ceil((Math.max(...full.map(({ resetAt }) => resetAt)) - now) / 1000);

    for (const { name, count, resetAt } of states) kv.put(name, { count: count + 1, resetAt });
    const cleanAt = Math.max(...states.map(({ resetAt }) => resetAt));
    if (((await this.ctx.storage.getAlarm()) ?? 0) < cleanAt) await this.ctx.storage.setAlarm(cleanAt);
    return 0;
  }

  override async alarm(): Promise<void> {
    await this.ctx.storage.deleteAll();
  }
}

/** Groups IPv6 clients by /64, the smallest block a provider hands out. */
export function clientKey(ip: string): string {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  if (mapped) return mapped[1]!;
  if (!ip.includes(':')) return ip;
  const [head = '', tail] = ip.toLowerCase().split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const zeros = tail === undefined ? 0 : 8 - left.length - right.length;
  const groups = [...left, ...Array<string>(Math.max(0, zeros)).fill('0'), ...right];
  return `${groups.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(':')}::/64`;
}
