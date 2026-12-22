import { cloudflareTest } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: './wrangler.jsonc' },
      // Tests replace the AI binding, so they never call Cloudflare.
      remoteBindings: false,
      miniflare: {
        bindings: {
          TURNSTILE_SECRET_KEY: 'test-secret',
          SMTP_USER: 'test-user',
          SMTP_KEY: 'test-key',
          EMAIL_TO: 'owner@example.com',
        },
      },
    }),
  ],
});
