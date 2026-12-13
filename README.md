# Markdown Archive Engine

Turn any folder of Markdown into a quiet, fast reading site on GitHub Pages.

Files on the left, the note in the middle, its outline on the right - light
and dark, full-text search, and nothing to configure. Your content stays in
its own repository; this engine only builds it.

## How it works

```mermaid
flowchart TD
    content["Content repo<br/>Markdown, code, PDFs"] -- push to main --> ci["GitHub Actions"]
    engine["This engine"] -- checked out --> ci
    ci --> build["astro build + Pagefind<br/>links, Shiki, Mermaid, search index"]
    build -- publish --> pages["gh-pages branch"]
    pages --> site["you.github.io/repo"]
```

Every push to a content repo rebuilds its site. The content repo holds only
Markdown and files; the engine is checked out fresh by CI, so all sites pick
up engine updates on their next build.

## Features

- **Three-pane reader** - collapsible file explorer and outline, frosted header, mobile sheets
- **Search** - Pagefind full-text index, <kbd>⌘K</kbd> / <kbd>Ctrl K</kbd>
- **Code** - Shiki highlighting in both themes, copy buttons, no line wrapping
- **Diagrams** - fenced `mermaid` blocks render as diagrams, in both themes
- **Links just work** - relative `.md` links (with `#anchors`) become site routes
- **Files too** - images, PDFs and sources are published and shown beside their note
- **Zero config** - the root `README.md` is the homepage; its `#` heading names the site

## Quick start

Scaffold a new archive:

```bash
curl -fsSL https://raw.githubusercontent.com/SpreadSheets600/markdown-archive-engine/main/install.sh \
  | bash -s -- my-archive
```

Or adopt an existing Markdown repo:

1. Copy [`template/workflow.yml`](https://github.com/SpreadSheets600/markdown-archive-engine/blob/main/template/workflow.yml) to `.github/workflows/docs.yml`.
2. Push to `main`.
3. In **Settings → Pages**, deploy from the `gh-pages` branch.

Pin the workflow's `ref:` to a release tag to freeze the engine version.

## Writing content

| You write | You get |
| --- | --- |
| `README.md` at the root | The homepage |
| `notes/sorting.md` | `/notes/sorting` |
| `notes/README.md` | `/notes` |
| `[see](notes/sorting.md#complexity)` | A working site link |
| `![](diagram.png)`, `lab.pdf`, `main.c` | Published as-is, listed under the note |
| `notes/ideas.xml` (a [Quiet](https://quiet.md) document) | Rendered to Markdown at build time, so it is `/notes/ideas` too |

## Local preview

With the engine checked out next to your content (the installer puts it in
`.engine/`):

```bash
cd .engine
npm install
npm run dev       # live preview
npm run build     # astro build + search index → dist/
```

Point the engine at your content with a `.contentdir` file in the engine
folder (`SITE_BASE` / `SITE_URL` env vars override `base` / `url`):

```ini
dir=..                      # content root, relative to the engine
base=/my-archive            # repo name for project pages; empty for user sites
url=https://you.github.io
```

## Troubleshooting

- **Every page 404s** - `base` doesn't match the repo name, or Pages isn't serving `gh-pages`.
- **"Search index unavailable"** - the build skipped Pagefind; always use `npm run build`.
- **Stale content in dev** - delete `.astro/` and restart.

## Contributing

Agents and maintainers: read [`AGENTS.md`](AGENTS.md) first - it records the
architecture, known pitfalls and the release checklist.

## License

[MIT](LICENSE)
