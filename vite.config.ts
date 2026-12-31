import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: '/',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds, and creates dist/404.html for GitHub Pages SPA fallback.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          const indexHtml = path.resolve(distDir, 'index.html');
          const notFoundHtml = path.resolve(distDir, '404.html');
          if (fs.existsSync(indexHtml)) {
            const baseHtml = fs.readFileSync(indexHtml, 'utf-8');

            // 404 fallback should never be indexed as a duplicate of the homepage
            fs.writeFileSync(
              notFoundHtml,
              baseHtml.replace(
                '<meta name="robots" content="index, follow" />',
                '<meta name="robots" content="noindex, follow" />'
              )
            );

            // Legal placeholder routes (/terms, /privacy): HTTP 200, self-canonical, noindex until full legal copy is published
            for (const route of ['terms', 'privacy']) {
              const routeDir = path.resolve(distDir, route);
              fs.mkdirSync(routeDir, {recursive: true});
              const routeHtml = baseHtml
                .replace(
                  '<meta name="robots" content="index, follow" />',
                  '<meta name="robots" content="noindex, follow" />'
                )
                .replace(
                  '<link rel="canonical" href="https://defibeo.com/" />',
                  `<link rel="canonical" href="https://defibeo.com/${route}" />`
                );
              fs.writeFileSync(path.resolve(routeDir, 'index.html'), routeHtml);
            }

            // Static HTTP 200 redirect stubs for legacy paths reported as 404 or crawled-not-indexed in Google Search Console
            const legacyRedirects: Array<{
              from: string;
              to: string;
              canonical: string;
            }> = [
              {from: 'fr', to: 'https://defibeo.com/#fr', canonical: 'https://defibeo.com/'},
              {from: 'en', to: 'https://defibeo.com/#en', canonical: 'https://defibeo.com/'},
              {from: 'eng', to: 'https://defibeo.com/#en', canonical: 'https://defibeo.com/'},
              {from: 'es', to: 'https://defibeo.com/#es', canonical: 'https://defibeo.com/'},
              {from: 'pt', to: 'https://defibeo.com/#pt', canonical: 'https://defibeo.com/'},
              {from: 'nl', to: 'https://defibeo.com/#nl', canonical: 'https://defibeo.com/'},
              {from: 'de', to: 'https://defibeo.com/#de', canonical: 'https://defibeo.com/'},
              {from: 'ch', to: 'https://defibeo.com/#fr', canonical: 'https://defibeo.com/'},
              {from: 'be', to: 'https://defibeo.com/#fr', canonical: 'https://defibeo.com/'},
              {from: 'uk', to: 'https://defibeo.com/#en', canonical: 'https://defibeo.com/'},
              {from: 'documents', to: 'https://defibeo.com/', canonical: 'https://defibeo.com/'},
              {from: 'documents/privacypolicy', to: 'https://defibeo.com/privacy', canonical: 'https://defibeo.com/privacy'},
              {from: 'documents/dataprotection', to: 'https://defibeo.com/privacy', canonical: 'https://defibeo.com/privacy'},
              {from: 'documents/termsuse', to: 'https://defibeo.com/terms', canonical: 'https://defibeo.com/terms'},
              {from: 'privacypolicy', to: 'https://defibeo.com/privacy', canonical: 'https://defibeo.com/privacy'},
              {from: 'termsofuse', to: 'https://defibeo.com/terms', canonical: 'https://defibeo.com/terms'},
              {from: 'publicfiles', to: 'https://defibeo.com/', canonical: 'https://defibeo.com/'},
            ];

            for (const {from, to, canonical} of legacyRedirects) {
              const targetDir = path.resolve(distDir, from);
              fs.mkdirSync(targetDir, {recursive: true});
              const redirectHtml = `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <title>Defibeo — Redirection</title>
    <meta name="robots" content="noindex, follow" />
    <link rel="canonical" href="${canonical}" />
    <meta http-equiv="refresh" content="0; url=${to}" />
    <script>window.location.replace(${JSON.stringify(to)});</script>
  </head>
  <body>
    <p>Redirection vers <a href="${to}">${to}</a>…</p>
  </body>
</html>
`;
              fs.writeFileSync(path.resolve(targetDir, 'index.html'), redirectHtml);
            }
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
