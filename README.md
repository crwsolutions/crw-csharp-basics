# C# Basics — static HTML presentation

A **build-time bundler** that turns a folder of Markdown slides into a single,
self-contained, **offline** HTML presentation built on
[reveal.js](https://revealjs.com). Each slide is its own Markdown file; the
build script discovers them in filename order, renders the Markdown with
reveal.js' **built-in Markdown parser**, compiles **Mermaid** diagrams, embeds
**SVG / images** as data URIs, and inlines the reveal.js + mermaid libraries and
the custom theme into one file you can open with a double-click.

No server, no internet, and nothing to install on the machine that *runs* the
deck — only Node.js is needed on the machine that *builds* it.

---

## Why this design

| Requirement | How it's met |
|---|---|
| One Markdown file per slide | `slides/NN-*.md`, ordered by the numeric prefix |
| Built-in reveal.js Markdown parser | Each slide is wrapped as `<section data-markdown>` + an inline `<script type="text/template">`, parsed client-side by reveal's Markdown plugin |
| Mermaid diagrams | ` ```mermaid ` fences in a slide; rendered in the browser with the inlined mermaid build |
| Inline + external SVG / images | Inline SVG passes through; external files in `slides/assets/` are embedded as `data:` URIs at build time |
| Shared theme, kept out of slides | `theme/theme.css` (defines reveal's `--r-*` variables); slides never carry CSS |
| Single self-contained file | All JS/CSS/diagrams/images inlined into `output/presentation.html` |
| Git-friendly | Only sources are committed; `output/` and `node_modules/` are ignored |
| LLM / agent-friendly | Each slide is an independent, self-contained file an agent can edit on its own |

> **Note on "compiles Mermaid to SVG".** The bundler does **not** pre-render
> Mermaid at build time; it ships the diagram *source* and lets the inlined
> Mermaid library compile it to SVG in the browser when the deck loads. This is
> deliberate: a headless renderer (jsdom) cannot measure SVG text
> (`getBBox`/`getComputedTextLength` are missing), so build-time SVG comes out
> with a broken `viewBox`. Rendering in a real browser is what guarantees
> correct layout. The end result is the same — every diagram is a real SVG.
>
> Two browser quirks are handled in the boot script in [build.js](build.js):
> mermaid code blocks are tagged `no-highlight` (hljs has no `mermaid`
> language and its auto-detect would otherwise rewrite the source with
> `<span>` markup before mermaid reads it), and diagrams are rendered only
> while their slide is visible (reveal hides inactive slides with
> `display:none`, where mermaid's text measurement reports zeros and the
> layout collapses).

---

## Requirements

- **Node.js 18+** (with `npm`) — only needed to *build*. `build.ps1` finds it on
  PATH or in the standard install location and runs `npm install` once if the
  libraries are missing.
- **PowerShell 7** (`pwsh`) — the build entry point.

The libraries are pinned in [package.json](package.json) and installed into
`node_modules/` (git-ignored): `reveal.js@6.0.2`, `mermaid@12.1.0`.

---

## Building

From the repository root:

```powershell
# Production: a single deck that starts on slide 1
.\build.ps1

# Development: adds a slide-navigation dropdown + keeps your place on refresh
.\build.ps1 -Dev

# Development + auto-rebuild while you edit (and live reload in the page)
.\build.ps1 -Dev -Watch
```

| Mode | Output file |
|---|---|
| `.\build.ps1` | `output/presentation.html` |
| `.\build.ps1 -Dev` | `output/presentation.dev.html` |

- **Production** is the file you distribute: standalone, starts on slide 1, no
  developer chrome.
- **Development** is for working on the deck. It adds a small **"Slide" dropdown**
  (top-left) to jump straight to any slide — the point when you're fiddling with
  slide 22 specifically.

### Development workflow

1. `.\build.ps1 -Dev -Watch`
2. Open **`http://localhost:8420/`** in a browser — the same command starts a
   tiny local dev server that serves the newest build with caching disabled, so
   every edit **live-reloads** the page (position is kept via the URL hash).
3. Edit `slides/NN-*.md` (or `theme/theme.css` or `presentation.json`).
4. The watcher rebuilds in ~a second and the browser updates. `Ctrl+C` stops
   the watcher and the server.

**Staying on your slide across a refresh.** The dev build writes the current
slide to the URL fragment (e.g. `#/5`), and reveal.js reads that fragment back on
load. So when you refresh while on slide 5, you come back on slide 5 — not slide
1. This works even when opening the file directly from disk (it uses the plain
`location.hash`, not the history API), so a manual rebuild + `Ctrl-F5` works
from the double-clicked file too. The live reload itself needs the page over
`http` — `fetch` is blocked from `file://` and browsers cache those
aggressively, which is exactly what the built-in dev server solves.

---

## Slide format

A slide is a normal Markdown file. The filename sets its order; everything else
is content.

````markdown
# Slide title

Some **Markdown** text.

```mermaid
flowchart LR
  A[Start] --> B{Check}
  B -->|yes| C[Done]
```

An external asset, embedded at build time:

![alt](assets/diagram.svg)
````

Notes for writing slides (these keep the build output clean):

- **Order** = filename. Use zero-padded prefixes (`01-intro.md`, `02-…`, …) so
  lexicographic order matches the numbers. Files starting with `_` are ignored.
- **One top-level heading** (`# …`) is used as the slide's title in the dev
  navigation dropdown.
- **Mermaid** — use a fenced ` ```mermaid ` block. Keep the diagram text
  plain (no HTML entities like `&mdash;` inside the diagram — they would be
  rendered literally).
- **Images / assets** — reference files under `slides/assets/` with a path
  relative to the slide file (`assets/foo.svg`). The build rewrites it to a
  `data:` URI. Inline `<svg>` is also fine.
- **Per-slide styling** — avoid inline CSS in slides; put shared styling in
  `theme/theme.css`. If you need a tweak, use small helper classes already
  defined in the theme (`.kicker`, `.lead`, `.muted`, `.center-content`,
  `.r-accent`) or add new ones there.
- **Elements** — the Markdown parser treats a single line of HTML as raw HTML and
  a *block* of HTML (with surrounding blank lines) as raw HTML too. For small
  inline markup (a `<span class="kicker">…</span>` or a one-line `<svg>`), a
  single line is the safe form.

---

## Configuration

Global, presentation-level settings live in [presentation.json](presentation.json):

```jsonc
{
  "title": "C# Basics",
  "author": "Colin",
  "width": 1280, "height": 720, "margin": 0.06,
  "transition": "slide",
  "controls": true, "progress": true, "overview": true,
  "slideNumber": "c/t",
  "theme": "theme/theme.css",
  "slidesDir": "slides",
  "mermaid": { "theme": "default", "themeVariables": { "fontFamily": "…" } }
}
```

These map onto reveal.js' `Reveal.initialize()` options (plus `mermaid`, which is
used to configure the inlined Mermaid library).

---

## How the build works (under the hood)

`build.ps1` is a thin, robust wrapper: it parses arguments, locates Node, runs
`npm install` if the libraries are missing, then calls [build.js](build.js).
Node does the bundling because it is the runtime both reveal.js and mermaid ship
for. Node does **not** have to be present on the machine that *opens* the
deck — everything is inlined.

[build.js](build.js) does four things:

1. **Discover & sort** every `slides/*.md` by filename.
2. **Embed assets** — rewrite image/SVG references to `data:` URIs.
3. **Wrap slides** — each becomes `<section data-markdown>` + an inline
   `<script type="text/template">` (reveal's Markdown plugin parses these
   client-side, which is what keeps the file a single self-contained document).
4. **Bundle** — emit one HTML file with the inlined `reveal.js`, the reveal
   Markdown plugin, the mermaid library (as a classic `<script>`), the
   theme CSS, a small boot script, and the dev-only nav when `-Dev`.

The inlined libraries are read straight from `node_modules` at build time, so a
`npm install` / `npm update` changes what gets bundled — there is no separate
vendor copy to keep in sync.

### Verifying a build

A few throwaway scripts (git-ignored) exercise the generated file:
`verify.mjs` (structure + reveal/markdown init + offline self-containment,
via jsdom), `verify-dev.mjs` (the "refresh keeps your slide" behavior), and
`verify-mermaid.mjs` (that the deck's Mermaid source is valid and compiles to
an SVG, via jsdom).

```powershell
node verify.mjs output/presentation.html
node verify-dev.mjs
node verify-mermaid.mjs
```

Those confirm everything up to real SVG layout. `browser-check.mjs` goes one
step further: it opens the built deck in headless Chrome and checks the final
DOM — both render paths (load-at-hash and navigating via `slidechanged`) —
for a correctly laid-out mermaid SVG and working C# highlighting. Chrome
needs to be on the machine.

```powershell
node browser-check.mjs
```

---

## Repository layout

```
.
├─ build.ps1              # PowerShell build entry point
├─ build.js               # Node bundler (called by build.ps1)
├─ presentation.json      # global presentation config
├─ package.json           # pinned reveal.js + mermaid
├─ theme/
│  └─ theme.css           # shared theme (defines reveal's --r-* variables)
├─ slides/                # one Markdown file per slide
│  ├─ 01-intro.md
│  ├─ 02-agenda.md
│  ├─ 03-what-is-programming.md
│  ├─ 04-what-do-you-need.md
│  └─ 05-sdk.md           # contains a ```mermaid diagram
├─ output/                # GENERATED (git-ignored)
│  ├─ presentation.html   # production deck
│  └─ presentation.dev.html
└─ README.md
```

## Distribution

Share `output/presentation.html`. It is a single file — no sidecar assets, no
server, no internet. Open it with a double-click (or drop it on any browser).
