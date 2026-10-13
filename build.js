#!/usr/bin/env node
// ---------------------------------------------------------------------------
// build.js — build-time bundler for a self-contained reveal.js presentation.
//
// Reads every slide (one Markdown file per slide) from slides/, wraps each for
// reveal.js' built-in Markdown plugin, inlines the vendored reveal.js + mermaid
// libraries and the custom theme, and writes a single standalone HTML file.
//
// Called by build.ps1 (PowerShell entry point). Node is used here because it is
// the runtime that both reveal.js and mermaid are distributed for; build.ps1
// handles argument parsing, Node discovery and friendly error reporting.
//
// Flags:
//   --dev     build the developer variant (slide-nav dropdown, hash position,
//             live reload when --watch) to output/presentation.dev.html
//   --prod    build the production variant to output/presentation.html (default)
//   --watch   (dev only) rebuild on change; enables live reload in the page
// ---------------------------------------------------------------------------
import {
  readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, watch, watchFile, statSync,
} from 'node:fs';
import { dirname, join, extname, sep, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import http from 'node:http';

const ROOT = dirname(fileURLToPath(import.meta.url));
const NM = join(ROOT, 'node_modules');

// --------------------------------------------------------------------- CLI
const argv = process.argv.slice(2);
const has = (f) => argv.includes(f);
const dev = has('--dev');
const watchMode = has('--watch');
const mode = dev ? 'dev' : 'prod';
const outName = dev ? 'presentation.dev.html' : 'presentation.html';

// --------------------------------------------------------------- vendored
const LIB = {
  revealJs: join(NM, 'reveal.js', 'dist', 'reveal.js'),
  markdownJs: join(NM, 'reveal.js', 'dist', 'plugin', 'markdown.js'),
  highlightJs: join(NM, 'reveal.js', 'dist', 'plugin', 'highlight.js'),
  mermaidJs: join(NM, 'mermaid', 'dist', 'mermaid.min.js'),
  revealCss: join(NM, 'reveal.js', 'dist', 'reveal.css'),
  resetCss: join(NM, 'reveal.js', 'dist', 'reset.css'),
  highlightCss: join(NM, 'reveal.js', 'dist', 'plugin', 'highlight', 'monokai.css'),
};
for (const [k, p] of Object.entries(LIB)) {
  if (!existsSync(p)) {
    console.error(`[crw] Missing vendored library: ${p}`);
    console.error('[crw] Run `npm install` (from ' + ROOT + ') to restore it.');
    process.exit(1);
  }
}
const read = (p) => readFileSync(p, 'utf8');

// ------------------------------------------------------------- asset embed
const MIME = {
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp',
  '.avif': 'image/avif', '.bmp': 'image/bmp', '.ico': 'image/x-icon',
  '.mp4': 'video/mp4', '.webm': 'video/webm',
};
const mimeFor = (p) => MIME[extname(p).toLowerCase()] || 'application/octet-stream';

// Turn a local asset path (relative to a slide file) into a data URI.
// Returns null for URLs / non-local paths so the original reference is kept.
function toDataUri(baseDir, path, warn) {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(path) || path.startsWith('#')) return null;
  const file = join(baseDir, path);
  if (!existsSync(file)) { warn('missing asset (left as-is): ' + path); return null; }
  const buf = readFileSync(file);
  return 'data:' + mimeFor(file) + ';base64,' + buf.toString('base64');
}

// Rewrite image references inside a slide's Markdown to embedded data URIs.
function embedImages(md, slideDir, warn) {
  // Markdown images:  ![alt](path "optional title")
  md = md.replace(/(!\[[^\]]*\]\()\s*([^\s)]+)(\s+["'][^"']*["'])?\s*(\))/g,
    (m, pre, path, title, post) => pre + ' ' + (toDataUri(slideDir, path, warn) || path) + (title ? ' ' + title : '') + ' ' + post);
  // HTML <img src="path">
  md = md.replace(/(<img\b[^>]*?\bsrc\s*=\s*["'])([^"']+)(["'])/gi,
    (m, pre, path, post) => pre + (toDataUri(slideDir, path, warn) || path) + post);
  return md;
}

// ------------------------------------------------------------------ slides
const cfgPath = join(ROOT, 'presentation.json');
if (!existsSync(cfgPath)) { console.error('[crw] presentation.json not found'); process.exit(1); }
const cfg = JSON.parse(read(cfgPath));
const slidesDir = join(ROOT, cfg.slidesDir || 'slides');
const themePath = join(ROOT, cfg.theme || 'theme/theme.css');
if (!existsSync(slidesDir)) { console.error('[crw] slides directory not found: ' + slidesDir); process.exit(1); }
if (!existsSync(themePath)) { console.error('[crw] theme not found: ' + themePath); process.exit(1); }

const warns = [];
const warn = (m) => warns.push(m);

const SCRIPT_END = '__SCRIPT_END__'; // matches reveal.js' placeholder for </script> in templates
const escapeAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const slideTitle = (md, fallback) => {
  const m = md.match(/^#{1,6}\s+(.+)$/m);
  if (!m) return fallback;
  return m[1].replace(/[`*_\[\]]/g, '').trim() || fallback;
};

// Discover slides by filename (numeric prefix sorts them in order).
function discoverSlides() {
  const files = readdirSync(slidesDir)
    .filter((f) => f.toLowerCase().endsWith('.md') && !f.startsWith('_'))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
  if (files.length === 0) { console.error('[crw] No slides found in ' + slidesDir); process.exit(1); }
  return files;
}

// Build the per-slide <section data-markdown> templates. Re-reads every slide
// file on each call so -Watch rebuilds reflect edits (never a stale copy).
function buildSlides() {
  const slides = discoverSlides().map((file) => {
    const slideDir = dirname(join(slidesDir, file));
    let md = read(join(slidesDir, file)).replace(/\r\n/g, '\n');
    md = embedImages(md, slideDir, warn);
    const base = file.replace(/^\d+[-_]?/, '').replace(/\.md$/i, '');
    const title = slideTitle(md, base.replace(/[-_]/g, ' '));
    const content = md.replace(/<\/script>/gi, SCRIPT_END);
    const section =
      '    <section data-markdown data-crw-file="' + escapeAttr(file) + '">\n' +
      '<script type="text/template" data-crw-title="' + escapeAttr(title) + '">\n' +
      content + '\n' +
      '</script>\n' +
      '    </section>\n';
    return { file, title, section, nav: { n: 0, t: title } };
  });
  slides.forEach((s, i) => { s.nav.n = i + 1; });
  return slides;
}

const DEV_NAV_CSS = [
  '#crw-slide-nav{position:fixed;top:12px;left:12px;z-index:9999;display:flex;align-items:center;gap:8px;',
  'font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:13px;color:#1b2540;',
  'background:rgba(255,255,255,.92);border:1px solid #d5dbe8;border-radius:8px;padding:6px 10px;',
  'box-shadow:0 4px 14px rgba(15,23,42,.18)}',
  '#crw-slide-nav .crw-slide-nav-label{font-weight:600;color:#5b6580}',
  '#crw-slide-nav .crw-slide-nav-select{font:inherit;color:#1b2540;background:#f7f9fc;border:1px solid #d5dbe8;',
  'border-radius:6px;padding:3px 6px;max-width:300px}',
].join('');
const devCss = dev ? '<style>\n' + DEV_NAV_CSS + '\n</style>\n' : '';

// Vendored libraries + framework CSS are read once: they never change during a
// watch session (an npm update means a watch restart), and re-reading
// mermaid.min.js (5.5 MB) on every rebuild would add ~2 s per cycle. Slides,
// theme and config are re-read per build so -Watch reflects every edit.
const revealCss = read(LIB.revealCss);
const resetCss = read(LIB.resetCss);
const highlightCss = read(LIB.highlightCss);
const revealJs = read(LIB.revealJs);
const markdownJs = read(LIB.markdownJs);
const highlightJs = read(LIB.highlightJs);
const mermaidJs = read(LIB.mermaidJs);

// The boot script. Kept free of backticks and ${ } so it can be emitted inside
// the HTML template literal below without any escaping.
const boot = [
  '(function () {',
  '  var CFG = __CRW_CONFIG__;',
  '  var DEV = __CRW_DEV__;',
  '  var LIVE = __CRW_LIVE__;',
  '  var SLIDES = __CRW_SLIDES__;',
  '  var MERMAID = CFG.mermaid || {};',
  '  var CONFIG = {};',
  '  for (var k in CFG) { if (k !== "mermaid" && k !== "theme" && k !== "slidesDir" && k !== "title" && k !== "author") CONFIG[k] = CFG[k]; }',
  '  CONFIG.markdown = { smartypants: false, breaks: false };',
  '  CONFIG.highlight = { highlightOnLoad: true };',
  '',
  '  // Plugin that runs between the markdown and highlight plugins.',
  '  // By the time init() executes the markdown plugin has already converted',
  '  // the slide templates into live DOM, so the code.mermaid elements exist.',
  '  // Tagging them "no-highlight" makes the highlight plugin (and hljs) skip',
  '  // them entirely. Without this, hljs has no "mermaid" language registered',
  '  // and its auto-detect rewrites the diagram source with <span> tokens',
  '  // before renderMermaid can read it - which is what caused the',
  '  // "Syntax error in text / flowchart LR<span class=hljs-se" parse failure.',
  '  var CRW_MERMAID_GUARD = {',
  '    id: "crw-mermaid-guard",',
  '    init: function (reveal) {',
  '      Array.prototype.slice.call(reveal.getRevealElement().querySelectorAll("code.mermaid"))',
  '        .forEach(function (el) { el.classList.add("no-highlight"); });',
  '    }',
  '  };',
  '  CONFIG.plugins = [ window.RevealMarkdown, CRW_MERMAID_GUARD, window.RevealHighlight ];',
  '',
  '  // Mermaid is inlined as a classic <script> (not a module), so',
  '  // window.mermaid is set synchronously - no polling needed.',
  '  // startOnLoad: false is critical: it must be set before the page',
  '  // "load" event fires, otherwise mermaid own load-hook renders the',
  '  // code blocks itself (with whatever markup is in the DOM at that',
  '  // moment) ahead of our single, controlled render pass below.',
  '  window.mermaid.initialize({',
  '    startOnLoad: false,',
  '    securityLevel: "loose",',
  '    theme: MERMAID.theme || "default",',
  '    themeVariables: MERMAID.themeVariables || {}',
  '  });',
  '',
  '  // Render the mermaid diagrams of the currently visible slides only.',
  '  // Reveal hides inactive slides with display:none, and mermaid measures',
  '  // text with getBBox(), which reports zeros for hidden elements - a',
  '  // diagram rendered while hidden gets a collapsed layout (tiny viewBox).',
  '  // Safe to call repeatedly: a rendered block no longer contains a',
  '  // code.mermaid element (the raw text is replaced by the SVG).',
  '  function renderVisibleMermaid() {',
  '    var scope = Reveal.getRevealElement();',
  '    var nodes = [];',
  '    Array.prototype.slice.call(scope.querySelectorAll("section.present")).forEach(function (section) {',
  '      Array.prototype.slice.call(section.querySelectorAll("code.mermaid")).forEach(function (code) {',
  '        var pre = code.closest("pre") || code;',
  '        pre.classList.add("mermaid");',
  '        // code is tagged no-highlight, so hljs left it untouched;',
  '        // textContent is the raw diagram source.',
  '        pre.textContent = code.textContent;',
  '        nodes.push(pre);',
  '      });',
  '    });',
  '    if (!nodes.length) { return Promise.resolve(); }',
  '    return window.mermaid.run({ nodes: nodes });',
  '  }',
  '',
  '  Reveal.initialize(CONFIG).then(function () {',
  '    var render = function () {',
  '      renderVisibleMermaid().catch(function (err) {',
  '        console.warn("[crw] Mermaid render failed: " + err.message);',
  '      });',
  '    };',
  '    render();',
  '    Reveal.on("slidechanged", render);',
  '    if (DEV) { buildSlideNav(); hashSync(); if (LIVE) liveReload(); }',
  '  });',
  '',
  '  // Dev-only: mirror the current slide into the URL hash so a refresh returns',
  '  // to the same slide. Uses plain location.hash (no history API) so it works',
  '  // from a file:// double-click. Reveal reads this hash on load via readURL().',
  '  function hashSync() {',
  '    function update() {',
  '      var i = Reveal.getIndices();',
  '      var target = "/" + (i.h || 0);',
  '      if (typeof i.v === "number" && i.v > 0) { target += "/" + i.v; }',
  '      var newHash = "#" + target;',
  '      if (location.hash !== newHash) { try { location.hash = newHash; } catch (e) {} }',
  '    }',
  '    Reveal.on("slidechanged", update);',
  '    update();',
  '  }',
  '',
  '  function buildSlideNav() {',
  '    var wrap = document.createElement("div");',
  '    wrap.id = "crw-slide-nav";',
  '    var label = document.createElement("span");',
  '    label.className = "crw-slide-nav-label";',
  '    label.textContent = "Slide";',
  '    var sel = document.createElement("select");',
  '    sel.className = "crw-slide-nav-select";',
  '    SLIDES.forEach(function (s) {',
  '      var opt = document.createElement("option");',
  '      opt.value = String(s.n - 1);',
  '      opt.textContent = s.n + ". " + s.t;',
  '      sel.appendChild(opt);',
  '    });',
  '    sel.addEventListener("change", function () { Reveal.slide(parseInt(sel.value, 10)); });',
  '    wrap.appendChild(label);',
  '    wrap.appendChild(sel);',
  '    document.body.appendChild(wrap);',
  '    var sync = function () { sel.value = String(Reveal.getIndices().h); };',
  '    Reveal.on("slidechanged", sync);',
  '    sync();',
  '  }',
  '',
  '  function liveReload() {',
  '    var baseline = null;',
  '    function tick() {',
  '      fetch("manifest.json?_=" + Date.now()).then(function (r) { return r.json(); }).then(function (j) {',
  '        if (baseline === null) { baseline = j.builtAt; }',
  '        else if (j.builtAt && j.builtAt !== baseline) { location.reload(); }',
  '        setTimeout(tick, 800);',
  '      }).catch(function () {',
  '        if (!window.__crwLiveWarned) {',
  '          window.__crwLiveWarned = true;',
  '          console.info("[crw] This page is open from disk (file://), where the browser blocks live reload and caches aggressively. For -Dev -Watch, open the http://localhost URL printed by the build instead. Rebuild + refresh also works over file:// - your slide is kept via the URL.");',
  '        }',
  '      });',
  '    }',
  '    tick();',
  '  }',
  '})();',
].join('\n');

function buildHtml() {
  // Fresh per-build reads: config, theme, and every slide (so -Watch reflects edits).
  const c = JSON.parse(read(cfgPath));
  const themeCss = read(themePath);
  const slides = buildSlides();
  const bootConfig = { ...c };
  bootConfig.hash = false;      // dev: we manage the URL hash ourselves (file://-safe, no history API)
  bootConfig.history = false;
  bootConfig.transition = c.transition || 'slide';
  const title = (c.title || 'Presentation').replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const slideSections = slides.map((s) => s.section).join('\n');
  const slidesJson = JSON.stringify(slides.map((s) => s.nav));

  const bootJs = boot
    .replace('__CRW_CONFIG__', JSON.stringify(bootConfig))
    .replace('__CRW_DEV__', JSON.stringify(dev))
    .replace('__CRW_LIVE__', JSON.stringify(dev && watchMode))
    .replace('__CRW_SLIDES__', slidesJson);
  const builtAt = new Date().toISOString();
  const outHtml = [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="UTF-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
    '<meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate">',
    '<title>' + title + '</title>',
    '<!-- Built ' + builtAt + ' by build.ps1 (' + mode + '). Self-contained: no network needed. -->',
    '<style>' + resetCss + '</style>',
    '<style>' + revealCss + '</style>',
    '<style>' + themeCss + '</style>',
    '<style>' + highlightCss + '</style>',
    devCss,
    '</head>',
    '<body>',
    '<div class="reveal">',
    '<div class="slides">',
    slideSections,
    '</div>',
    '</div>',
    '<script>' + revealJs + '</script>',
    '<script>' + markdownJs + '</script>',
    '<script>' + highlightJs + '</script>',
    // Classic script (NOT a module): mermaid.min.js is an IIFE bundle that
    // writes globalThis["mermaid"] at the end. In a module script its
    // top-level var is module-scoped, so that final assignment throws
    // "Cannot read properties of undefined (reading 'mermaid')" and
    // window.mermaid is never set. Classic keeps it synchronous and
    // guarantees window.mermaid before the boot script below runs.
    '<script>' + mermaidJs + '</script>',
    '<script>' + bootJs + '</script>',
    '</body>',
    '</html>',
    '',
  ].join('\n');
  return { html: outHtml, slideCount: slides.length };
}

// ------------------------------------------------------------------- build
const outDir = join(ROOT, 'output');
const outPath = join(outDir, outName);

function doBuild() {
  const t0 = Date.now();
  const { html, slideCount } = buildHtml();
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
  writeFileSync(outPath, html, 'utf8');
  const manifest = {
    builtAt: new Date().toISOString(), mode, slides: slideCount,
    size: Buffer.byteLength(html, 'utf8'),
  };
  writeFileSync(join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
  const mb = (Buffer.byteLength(html, 'utf8') / 1048576).toFixed(2);
  console.log('[crw] ' + mode + ': ' + slideCount + ' slide(s) -> ' + outPath + '  (' + mb + ' MB, ' + (Date.now() - t0) + ' ms)');
  for (const w of warns) console.log('      ! ' + w);
  warns.length = 0;
  return manifest;
}

// ------------------------------------------- watch mode: local http server
// file:// pages cannot fetch() (so live reload cannot poll) and browsers cache
// them aggressively, which is why an edited slide may only appear after a full
// close/reopen. In -Watch mode we therefore also serve output/ over http with
// Cache-Control: no-store, so the browser always fetches the newest build and
// the page can live-reload itself. Pure node:http - no extra dependencies.
function startDevServer(port) {
  port = port || 8420;
  const typeFor = (p) => ({ '.html': 'text/html; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml' }[extname(p).toLowerCase()] || 'application/octet-stream');
  const server = http.createServer((req, res) => {
    try {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const rel = urlPath === '/' ? '/' + outName : urlPath;
      const file = join(outDir, rel);
      if (file !== outDir && !file.startsWith(outDir + sep)) { res.writeHead(403); res.end('Forbidden'); return; }
      if (!existsSync(file) || !statSync(file).isFile()) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, {
        'Content-Type': typeFor(file),
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'Pragma': 'no-cache',
        'Access-Control-Allow-Origin': '*',
      });
      res.end(readFileSync(file));
    } catch (e) {
      res.writeHead(500);
      res.end('Error: ' + e.message);
    }
  });
  server.on('error', (e) => {
    if (e.code === 'EADDRINUSE') {
      console.log('[crw] port ' + port + ' is already in use; the http live-reload URL is unavailable (file:// fallback applies)');
    } else {
      console.warn('[crw] dev server error: ' + e.message);
    }
  });
  server.listen(port, '127.0.0.1', () => {
    const url = 'http://localhost:' + port + '/';
    console.log('');
    console.log('[crw] dev server running: ' + url  + outName);
    console.log('[crw] Open that URL for live reload. The double-clicked file:// copy is subject to browser caching.');
    console.log('[crw] Ctrl+C stops the watcher and the server.');
  });
}

if (watchMode && dev) {
  console.log('[crw] watch: rebuilding on change in ' + slidesDir + ', ' + themePath);
  let timer = null;
  const schedule = () => { if (timer) clearTimeout(timer); timer = setTimeout(doBuild, 350); };
  try { watch(slidesDir, { recursive: true }, () => schedule()); }
  catch (e) { console.warn('[crw] directory watch unavailable: ' + e.message); }
  for (const p of [themePath, cfgPath]) { try { watchFile(p, { interval: 300 }, () => schedule()); } catch (e) { /* ignore */ } }
  doBuild();
  startDevServer();
} else {
  doBuild();
}
