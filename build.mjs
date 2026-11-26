// Builds dist/: one page per language in src/content/, a 404, static files, robots.txt, sitemap.xml with hreflang.
// The plumbing every site needs; the design lives in src/page.mjs, src/css/main.css and src/js/.
// node build.mjs            (OUT=dir to build elsewhere, SITE=https://example.com for absolute URLs)
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { renderPage, render404 } from './src/page.mjs';

const OUT = process.env.OUT || 'dist';
// Absolute base for canonical, og:image, hreflang and the sitemap (SITE=https://example.com to override)
const SITE = (process.env.SITE || "https://claudedeck.dev").replace(/\/$/, "");
rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'assets/js'), { recursive: true });

// Languages: every src/content/<lang>.js, the default one has path '/'
const langs = [];
for (const f of readdirSync('src/content').filter(f => f.endsWith('.js')).sort()) langs.push((await import(`./src/content/${f}`)).default);
langs.sort((a, b) => a.path.length - b.path.length);

// Fonts: latin and latin-ext subsets plus fallback faces are committed in src/fonts/ (cut from the @fontsource-variable files with a subsetting script, ranges in ranges.json), declared from fonts.json
let fontCss = '', preloads = {};
if (existsSync('fonts.json') && existsSync('src/fonts/ranges.json')) {
  const cfg = JSON.parse(readFileSync('fonts.json', 'utf8'));
  const kept = JSON.parse(readFileSync('src/fonts/ranges.json', 'utf8'));
  mkdirSync(join(OUT, 'fonts'), { recursive: true });
  for (const fam of cfg.families) for (const sub of ['latin', 'latin-ext']) {
    const name = `${fam.file}-${sub}.woff2`;
    cpSync(join('src/fonts', name), join(OUT, 'fonts', name));
    fontCss += `@font-face{font-family:'${fam.name}';font-style:normal;font-display:swap;font-weight:${fam.weight || '100 900'};${fam.stretch ? `font-stretch:${fam.stretch};` : ''}src:url(/fonts/${name}) format('woff2');unicode-range:${kept[sub]}}`;
  }
  if (existsSync('src/fonts/fallback.css')) fontCss = readFileSync('src/fonts/fallback.css', 'utf8') + fontCss;
  preloads = cfg.preload || {};
}

const js = await build({
  entryPoints: ['src/js/main.js'], bundle: true, splitting: true, format: 'esm', minify: true, target: ['es2020', 'safari15'],
  outdir: join(OUT, 'assets/js'), entryNames: '[name]-[hash]', chunkNames: '[name]-[hash]', loader: { '.json': 'json' }, metafile: true, legalComments: 'none',
});
const mainJs = '/' + Object.keys(js.metafile.outputs).find(f => /main-.*\.js$/.test(f)).slice(OUT.length + 1);
const css = (fontCss + readFileSync('src/css/main.css', 'utf8'))
  .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{};,>])\s*/g, '$1').replace(/:\s+/g, ':').replace(/;}/g, '}').trim();

const head = c => (preloads[c.lang] || preloads.default || []).map(f => `<link rel="preload" href="/fonts/${f}" as="font" type="font/woff2" crossorigin>`).join('\n');
for (const c of langs) {
  mkdirSync(join(OUT, c.path), { recursive: true });
  writeFileSync(join(OUT, c.path, 'index.html'), renderPage(c, { css, mainJs, preload: head(c), langs, SITE }));
}
writeFileSync(join(OUT, '404.html'), render404(langs[0], { css, mainJs, preload: head(langs[0]), langs, SITE }));
if (existsSync('src/static')) cpSync('src/static', OUT, { recursive: true });

writeFileSync(join(OUT, 'robots.txt'), process.env.NOINDEX ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${langs.map(c => `  <url><loc>${SITE}${c.path}</loc><lastmod>${today}</lastmod>
${langs.map(l => `    <xhtml:link rel="alternate" hreflang="${l.locale}" href="${SITE}${l.path}"/>`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${langs[0].path}"/>
  </url>`).join('\n')}
</urlset>
`);
const sizes = Object.entries(js.metafile.outputs).filter(([f]) => f.endsWith('.js')).map(([f, o]) => `${f.split('/').pop()} ${(o.bytes / 1024).toFixed(1)} kB`);
console.log(`built ${OUT}: ${langs.map(c => c.lang).join(', ')}; css ${(css.length / 1024).toFixed(1)} kB; js ${sizes.join(', ')}`);
