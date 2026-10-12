# AGENTS.md

This repository is a presentation about programming in C#. The slides are the
content: one Markdown file per slide in `slides/`, bundled by `build.ps1` into
a single self-contained, offline HTML deck.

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

## Build

- `.\build.ps1` → production deck `output/presentation.html`.
- `.\build.ps1 -Dev -Watch` → dev deck + live reload; open `http://localhost:8420/`
  (keeps your slide across reloads).
- `output/` and `node_modules/` are generated — never edit or commit them.
  Node 18+ required; libraries are pinned in `package.json`.
