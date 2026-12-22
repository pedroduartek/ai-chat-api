import type { Env } from './env';

type Level = 'info' | 'warning' | 'error';

/** Writes to Workers Logs and, when configured, to Grafana Loki after the response is sent. */
export class Logger {
  private readonly lines: { level: Level; ts: string; line: string }[] = [];

  constructor(private readonly env: Env) {}

  write(level: Level, message: string, fields: Record<string, unknown> = {}): void {
    const line = JSON.stringify({ '@t': new Date().toISOString(), '@m': message, ...fields, Application: 'ai-chat-api' });
    console[level === 'warning' ? 'warn' : level](line);
    this.lines.push({ level, ts: `${Date.now()}000000`, line });
  }

  async flush(): Promise<void> {
    const { GRAFANA_LOKI_URL: url, GRAFANA_LOKI_USER: user, GRAFANA_LOKI_API_KEY: key } = this.env;
    if (!url || !user || !key || this.lines.length === 0) return;
    const streams = this.lines.splice(0).map(({ level, ts, line }) => ({
      stream: { app: 'ai-chat-api', env: 'Production', level },
      values: [[ts, line]],
    }));
    try {
      const response = await fetch(`${url.replace(/\/$/, '')}/loki/api/v1/push`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Basic ${btoa(`${user}:${key}`)}` },
        body: JSON.stringify({ streams }),
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) console.warn(`Loki push failed: ${response.status}`);
    } catch (error) {
      console.warn('Loki push failed', error);
    }
  }
}
