import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import guard from './integrations/guard.mjs';

export default defineConfig({
  site: 'https://prielkrishtal.github.io',
  trailingSlash: 'ignore',
  security: {
    csp: {
      algorithm: 'SHA-256',
      directives: [
        "default-src 'none'",
        "connect-src 'self'",
        "font-src 'self'",
        "img-src 'self'",
        "manifest-src 'self'",
        "base-uri 'none'",
        "form-action 'none'",
        "frame-src 'none'",
        "object-src 'none'",
        "worker-src 'none'",
        'upgrade-insecure-requests',
      ],
      styleDirective: {
        resources: ["'self'", { resource: "'unsafe-inline'", kind: 'attribute' }],
      },
    },
  },
  vite: {
    plugins: [tailwindcss()],
    build: { sourcemap: false },
  },
  integrations: [guard()],
});
