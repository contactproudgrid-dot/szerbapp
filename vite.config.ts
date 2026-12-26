import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath } from 'node:url';

// A "base" a GitHub Pages címhez kell: https://<felhasználó>.github.io/szerbapp/
// A `vite build --mode elonezet` service worker nélküli előnézetet készít.
export default defineConfig(({ mode }) => {
  const preview = mode === 'elonezet';
  return {
    base: preview ? './' : (process.env.BASE_PATH ?? '/szerbapp/'),
    resolve: preview
      ? { alias: { 'virtual:pwa-register/react': fileURLToPath(new URL('./src/data/nopwa.ts', import.meta.url)) } }
      : {},
    build: { outDir: preview ? 'dist-elonezet' : 'dist' },
    plugins: [
      react(),
      ...(preview
        ? []
        : [
            VitePWA({
              registerType: 'prompt',
              includeAssets: ['icons/apple-touch-icon.png'],
              manifest: {
                name: 'Szerbül',
                short_name: 'Szerbül',
                description: 'Szerb nyelvtanulás magyaroknak, offline',
                lang: 'hu',
                display: 'standalone',
                start_url: '.',
                scope: '.',
                background_color: '#f2f2f7',
                theme_color: '#f2f2f7',
                icons: [
                  { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
                  { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
                  { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
                ],
              },
              workbox: { globPatterns: ['**/*.{js,css,html,png,svg,json}'] },
            }),
          ]),
    ],
  };
});
