// Runs the unchanged frontend with the database bridge added.
import fs from 'fs';
import { fileURLToPath } from 'url';
import { defineConfig, mergeConfig } from 'vite';
import base from '../vite.config';

export default defineConfig((env) =>
  mergeConfig(base(env), {
    root: fileURLToPath(new URL('..', import.meta.url)),
    plugins: [
      {
        name: 'database-bridge',
        transformIndexHtml: () => [
          {
            tag: 'script',
            children: fs.existsSync(new URL('./bridge.js', import.meta.url))
              ? fs.readFileSync(new URL('./bridge.js', import.meta.url), 'utf8')
              : 'console.error("[ProductPass] Missing backend/bridge.js");',
            injectTo: 'head',
          },
        ],
      },
    ],
    server: {
      port: 3000,
      proxy: {
        '/api': {
          target: 'http://127.0.0.1:4000',
          changeOrigin: true,
        },
      },
    },
  }),
);
