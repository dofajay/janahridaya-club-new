import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

function buildStandaloneGithubHtml(distDir: string, rootDir: string): string | null {
  const indexPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexPath)) return null;

  let html = fs.readFileSync(indexPath, 'utf-8');

  // Mark standalone/GitHub/APK HTML exports so AI Studio preview-only buttons stay hidden
  html = html.replace(/<html\b([^>]*)>/i, '<html$1 data-standalone-export="1">');

  // Remove manifest link for single-file GitHub Pages drop-in compatibility
  html = html.replace(/<link[^>]*rel=["']manifest["'][^>]*>\s*/gi, '');

  // Inline built stylesheets
  html = html.replace(
    /<link[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/gi,
    (fullTag, href: string) => {
      const rel = href.replace(/^\//, '');
      const cssFile = path.join(distDir, rel);
      if (fs.existsSync(cssFile)) {
        const css = fs.readFileSync(cssFile, 'utf-8');
        return `<style>${css}</style>`;
      }
      return fullTag;
    }
  );

  // Prepare base64 replacements for images in src/assets/images so single index.html works standalone
  const imagesDir = path.join(rootDir, 'src/assets/images');
  const imageReplacements: Array<[string, string]> = [];
  if (fs.existsSync(imagesDir)) {
    for (const fileName of fs.readdirSync(imagesDir)) {
      const fullImgPath = path.join(imagesDir, fileName);
      if (fs.statSync(fullImgPath).isFile()) {
        const ext = path.extname(fileName).toLowerCase();
        const mime =
          ext === '.png'
            ? 'image/png'
            : ext === '.webp'
              ? 'image/webp'
              : ext === '.svg'
                ? 'image/svg+xml'
                : 'image/jpeg';
        const b64 = fs.readFileSync(fullImgPath).toString('base64');
        imageReplacements.push([`/src/assets/images/${fileName}`, `data:${mime};base64,${b64}`]);
      }
    }
  }

  // Extract module script(s), inline JS with embedded images, and place safely at end of body
  const inlinedScripts: string[] = [];
  html = html.replace(
    /<script[^>]*type=["']module["'][^>]*src=["']([^"']+)["'][^>]*><\/script>\s*/gi,
    (fullTag, src: string) => {
      const rel = src.replace(/^\//, '');
      const jsFile = path.join(distDir, rel);
      if (fs.existsSync(jsFile)) {
        let js = fs.readFileSync(jsFile, 'utf-8');
        for (const [imgPath, dataUri] of imageReplacements) {
          js = js.split(imgPath).join(dataUri);
        }
        js = js.replace(/<\/script/gi, '<\\/script');
        inlinedScripts.push(`<script type="module">\n${js}\n</script>`);
        return '';
      }
      return fullTag;
    }
  );

  if (inlinedScripts.length > 0) {
    html = html.replace('</body>', () => `${inlinedScripts.join('\n')}\n  </body>`);
  }

  const outPath = path.join(distDir, 'github-index.html');
  fs.writeFileSync(outPath, html, 'utf-8');
  return outPath;
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ and generates standalone dist/github-index.html for GitHub Pages.
      {
        name: 'copy-unbundled-src-assets-and-github-export',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
          buildStandaloneGithubHtml(distDir, __dirname);
        },
      },
      // Serves /github-index.html in Vite dev preview, building on-demand if missing.
      {
        name: 'serve-github-index-export',
        configureServer(server) {
          server.middlewares.use('/github-index.html', (req, res, next) => {
            if (req.method !== 'GET') {
              next();
              return;
            }
            const distDir = path.resolve(__dirname, 'dist');
            const outPath = path.join(distDir, 'github-index.html');
            const forceRebuild = req.url?.includes('rebuild=1');
            try {
              if (forceRebuild || !fs.existsSync(outPath)) {
                execSync('npx vite build', { cwd: __dirname, stdio: 'pipe' });
              }
              if (!fs.existsSync(outPath)) {
                res.statusCode = 500;
                res.end('Unable to generate standalone index.html');
                return;
              }
              const content = fs.readFileSync(outPath);
              res.statusCode = 200;
              res.setHeader('Content-Type', 'text/html; charset=utf-8');
              res.setHeader('Content-Disposition', 'attachment; filename="index.html"');
              res.setHeader('Content-Length', String(content.length));
              res.end(content);
            } catch (err) {
              res.statusCode = 500;
              res.end(err instanceof Error ? err.message : 'Build error');
            }
          });
        },
      },
    ],
    resolve: {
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
