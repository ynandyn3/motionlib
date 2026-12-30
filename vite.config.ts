import fs from 'node:fs';
import { management } from './web/server.ts';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
export default defineConfig({
  publicDir: 'library',
  // Keep local references available to Remotion without shipping them in a web build.
  build: { copyPublicDir: false },
  plugins: [
    react(),
    management(),
    {
      name: 'motionlib-public-assets',
      writeBundle(options) {
        for (const name of [
          'templates',
          'styles',
          'backgrounds',
          'fonts',
          'effects',
        ]) {
          fs.cpSync(
            path.join('library', name),
            path.join(options.dir || 'dist', name),
            { recursive: true },
          );
        }
      },
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (/^\/(?:library\/)?local\//.test(req.url || '')) {
            res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
            res.setHeader('Cache-Control', 'private, no-store');
            res.setHeader('X-Content-Type-Options', 'nosniff');
            if (
              !/^(?:127\.0\.0\.1|localhost)(?::\d+)?$/.test(
                req.headers.host || '',
              ) ||
              req.headers['sec-fetch-site'] === 'cross-site'
            ) {
              res.statusCode = 403;
              res.end();
              return;
            }
          }
          next();
        });
      },
    },
  ],
  server: {
    host: '127.0.0.1',
    hmr: false,
    watch: { ignored: ['**/.cache/**', '**/recycle/**'] },
  },
  resolve: { alias: { '@engine': path.resolve('engine') } },
});
