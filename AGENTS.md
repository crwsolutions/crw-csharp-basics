# AGENTS.md

This repository is a presentation about programming in C#. The slides are the
content: one Markdown file per slide in `slides/`, bundled by `build.ps1` into
a single self-contained, offline HTML deck.

Work slide by slide: implement and agree on one slide at a time before moving
on to the next.

## Slide rules

- Order = filename: zero-padded `NN-*.md` (`01-intro.md`, `02-agenda.md`, …);
  files starting with `_` are ignored.
- One `# heading` per slide — it becomes the slide title in the dev nav dropdown.
- No CSS in slides: shared styling lives in `theme/theme.css` (helper classes:
  `.kicker`, `.lead`, `.muted`, `.center-content`, `.r-accent`); add new classes there.
- Mermaid diagrams: fence with ` ```mermaid `; keep the diagram text plain
  (no HTML entities like `&mdash;`).
- Images: keep them in `slides/assets/`, reference relative to the slide
  (`assets/foo.svg`); the build embeds them as data URIs.
- Global settings (title, size, transition, mermaid theme) live in `presentation.json`.
- Language: the presentation is in Dutch — write slide text in Dutch (code and
  API names stay in English).
- Reveal.js Markdown extensions (not standard Markdown; the reveal.js Markdown
  plugin interprets them, other renderers may show them literally):
  - `<!-- .slide: data-background="#163247" -->` — set a slide attribute
    (background, visibility, transition, etc.).
  - `<!-- .element: class="fragment" -->` — set an element attribute; place it
    on the line of the element (or the line after it for headings).
  - Code line ranges in a fence: ` ```csharp [1-2|3] ` highlights the listed
    lines (the highlight plugin is already registered in the build).
  - Speaker notes: a `Note:` or `Notes:` paragraph after a blank line.
  - What is *not* possible from Markdown: theme/global config, plugins,
    `Reveal.initialize` options, complex layouts — those live in
    `presentation.json`, the HTML wrapper, or `build.js`.

## Build

- `.\build.ps1` → production deck `output/presentation.html`.
- `.\build.ps1 -Dev -Watch` → dev deck + live reload; open `http://localhost:8420/`
  (keeps your slide across reloads).
- `output/` and `node_modules/` are generated — never edit or commit them.
  Node 18+ required; libraries are pinned in `package.json`.
