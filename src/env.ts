import type { WindowLimiter } from './rateLimit';

export interface Env {
  AI: Ai;
  AI_MODEL: string;
  AI_BACKUP_MODEL: string;
  ALL_LIMIT: RateLimit;
  WINDOW_LIMIT: DurableObjectNamespace<WindowLimiter>;
  TURNSTILE_SECRET_KEY: string;
  SMTP_HOST: string;
  SMTP_USER: string;
  SMTP_KEY: string;
  EMAIL_FROM: string;
  EMAIL_TO: string;
  GRAFANA_LOKI_URL?: string;
  GRAFANA_LOKI_USER?: string;
  GRAFANA_LOKI_API_KEY?: string;
}
