# How the build works

```mermaid
flowchart LR
  MD["slides/*.md"] -->|markdown| BS["build.ps1"]
  TM["theme.css"] -->|theme| BS
  AS["svg + img assets"] -->|embed| BS
  RV["reveal.js 6"] -->|framework| BS
  MM["mermaid 12"] -->|diagrams| BS
  BS -->|bundle + inline| OUT["presentation.html"]
```

- The bundler reads every slide in filename order and wraps it for reveal.js.
- Reveal's **Markdown plugin** renders the content; **Mermaid** turns diagrams into SVG.
- The result is a self-contained file you can open with a double-click.
