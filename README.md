# akgun.codes

Personal site and writing archive of **Berk Akgün** — a terminal-flavored blog built
with Astro. Markdown in, static HTML out. No CMS, no database, no client framework.

- **Framework:** Astro 7 (static output)
- **Styling:** handcrafted CSS on top of Tailwind's reset + design tokens
- **Content:** Markdown with typed frontmatter, validated by Zod at build time
- **Code blocks:** Expressive Code + Shiki (Everforest dark/light)
- **Math:** KaTeX (`remark-math` + `rehype-katex`)
- **Search:** Pagefind (static index generated at build time)
- **Feeds:** RSS + sitemap
- **Deploy:** GitHub Pages via GitHub Actions (`akgun.codes`)

## Quick start

Requires **Node.js >= 22.23.4** (see `.nvmrc`).

```bash
npm install
npm run dev
```

The dev server prints a local URL (usually `http://localhost:4321`).

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with live reload |
| `npm run build` | Build the static site to `dist/` and generate the Pagefind index |
| `npm run preview` | Preview the production build locally |
| `npm run new -- "Post title"` | Create a new post in `src/content/blog/` |
| `npm run new:draft -- "Post title"` | Same, with `draft: true` |
| `npm run check` | Run Astro's type/content checks |
| `npm run clean` | Remove `dist/`, `.astro/`, and the content cache |

## Writing a post

### With the CLI

```bash
npm run new -- "Understanding HMAC" --tags security,cryptography

# with a description and an editor
npm run new -- "Understanding HMAC" \
  --tags security,cryptography \
  --description "What HMAC is and why plain hashing isn't enough." \
  --edit

# draft
npm run new:draft -- "A half-formed idea" --tags notes

# custom date / cover
npm run new -- "My post" --date 2026-12-20 --cover /assets/covers/my-cover.webp
```

The CLI writes a Markdown file with valid frontmatter, prints its path, and never
touches a CMS. Run `npm run new -- --help` for all options.

### With Markdown directly

Create `src/content/blog/<slug>.md`. The filename **is** the URL:
`src/content/blog/understanding-hmac.md` → `/posts/understanding-hmac/`.

```md
---
title: "Understanding HMAC"
description: "What HMAC is and why plain hashing isn't enough."
date: 2026-02-07T10:06:00+03:00
tags: [security, cryptography]
cover: /assets/covers/cover_hmac.webp
coverAlt: "Blurred code on a screen"
---

Write the post here. Standard Markdown and GFM work out of the box.
```

### Frontmatter reference

| Field | Required | Default | Notes |
| --- | --- | --- | --- |
| `title` | yes | — | Shown in the post, cards, RSS, and SEO tags |
| `description` | recommended | `""` | Used on cards, in search, and for SEO/RSS |
| `date` | yes | — | ISO date with timezone, e.g. `2026-02-07T10:06:00+03:00` |
| `updated` | no | — | Optional ISO date for `article:modified_time` |
| `tags` | no | `[]` | Array of strings; each tag gets a `/tags/<slug>/` page |
| `cover` | no | — | Path under `public/`, e.g. `/assets/covers/foo.webp`. WebP covers fall back to `public/og-default.jpg` for social previews; use JPG/PNG if you want the cover itself as the OG image. |
| `coverAlt` | no | `""` | Alt text for the cover image |
| `author` | no | `Berk Akgün` | Display name |
| `draft` | no | `false` | Drafts show in dev, never in a production build |
| `math` | no | `false` | Marks a post as using math (KaTeX CSS is always loaded) |
| `mermaid` | no | `false` | Marks a post as using Mermaid diagrams |
| `featured` | no | `false` | Reserved for future use |

### Markdown features

- **GitHub alerts** (rendered as terminal-style callouts):

  ```md
  > [!NOTE]
  > Useful context.

  > [!TIP]
  > A shortcut worth remembering.
  ```

  Supported types: `NOTE`, `TIP`, `IMPORTANT`, `WARNING`, `CAUTION`.

- **Math:** inline `$...$` and display `$$...$$` via KaTeX.
- **Code blocks:** fenced blocks are rendered by Expressive Code with copy buttons,
  editor/terminal frames, and syntax highlighting. Add a title with
  ```` ```ts title="example.ts" ````.
- **Tables:** GFM tables are wrapped in a horizontal scroll container on mobile.
- **Videos:** wrap an iframe in `.video-embed` for a responsive 16:9 player:

  ```html
  <div class="video-embed">
    <iframe
      src="https://www.youtube-nocookie.com/embed/VIDEO_ID"
      title="YouTube video player"
      loading="lazy"
      allowfullscreen
    ></iframe>
  </div>
  ```

- **Images:** put files in `public/assets/images/` and reference them with an
  absolute path: `![Alt text](/assets/images/diagram.png)`. Existing covers live in
  `public/assets/covers/`.

### Drafts

Set `draft: true` (or use `npm run new:draft`). Drafts are visible locally with
`npm run dev`, including a draft badge and an archive note, and are excluded from
production builds, RSS, search, and the sitemap. Set `draft: false` to publish.

## Editing the rest of the site

| What | Where |
| --- | --- |
| Name, role, socials, navigation, site URL | `src/config.ts` |
| Projects (Markdown collection) | `src/content/projects/*.md` |
| Projects page intro | `src/pages/projects/index.astro` |
| About page | `src/pages/about.astro` |
| Home page | `src/pages/index.astro` |
| Post page template | `src/pages/posts/[slug].astro` |
| Colors, typography, spacing | `src/styles/global.css` |
| Markdown pipeline / plugins | `astro.config.mjs` |
| Content schemas | `src/content.config.ts` |
| Static images, favicons, OG image | `public/` |

Project frontmatter supports `title`, `description`, `year`, `stack`, `role`,
`repo`, `live`, `status` (`active | shipped | archived | wip`), `accent`
(`green | cyan | amber`), `order`, and `featured`. Each project gets a detail page
at `/projects/<slug>/`.

The theme has a dark (default) and light mode. The choice is stored in
`localStorage` under `theme`; the no-flash script lives in
`src/layouts/BaseLayout.astro`. Theme tokens are `:root` and
`html[data-theme="light"]` variables in `src/styles/global.css`.

## Notes for AI assistants

This site is designed to be edited by an agent with plain file tools:

1. **Content is just files.** Blog posts are `src/content/blog/<slug>.md`; projects
   are `src/content/projects/<slug>.md`. There is no CMS, admin UI, or database.
2. **Create posts with the CLI** (non-interactive):

   ```bash
   npm run new -- "Post title" --tags security,nodejs --description "One-line summary" --no-edit
   ```

   Then replace `Write the post here.` with the body. Use `--draft` for drafts.
3. **Never rename the slug of a published post** unless you add a redirect — the
   slug is the URL (`/posts/<slug>/`).
4. **Frontmatter is validated.** `npm run build` fails loudly if a field is missing
   or the wrong type. `title` and a valid ISO `date` are required.
5. **Respect the Markdown conventions:** standard GFM, KaTeX math (`$...$` /
   `$$...$$`), GitHub alert blockquotes (`> [!NOTE]`), and absolute image paths
   (`/assets/images/...`).
6. **Verify with a build.** Run `npm run build` (and optionally `npm run check`)
   before considering a change done. Search is built during `npm run build` with
   Pagefind.
7. **Keep the design language.** Terminal-inspired mono headings, `~/` section
   labels, `$` prompts, green/cyan/amber on near-black, subtle grid background,
   warm-paper light mode. Use existing classes in `src/styles/global.css` rather
   than adding a UI framework.

## Project structure

```text
.
├── public/
│   ├── assets/            # Avatars, covers, inline post images
│   ├── CNAME              # Custom domain for GitHub Pages
│   ├── favicon.svg
│   ├── og-default.jpg
│   └── robots.txt
├── src/
│   ├── components/        # Header, Footer, SearchDialog, PostRow, Toc, Icon…
│   ├── content/
│   │   ├── blog/          # Markdown posts
│   │   └── projects/      # Markdown projects
│   ├── layouts/BaseLayout.astro
│   ├── lib/
│   │   ├── content.ts     # Post/project helpers, dates, reading time, tags
│   │   └── rehype.mjs     # Small Markdown rehype plugins
│   ├── pages/
│   │   ├── index.astro
│   │   ├── posts/[slug].astro
│   │   ├── projects/index.astro + [slug].astro
│   │   ├── tags/index.astro + [tag].astro
│   │   ├── about.astro, archives.astro, 404.astro
│   │   └── rss.xml.js
│   ├── styles/global.css
│   ├── config.ts
│   └── content.config.ts
├── tools/new-post.mjs     # CLI post generator
├── astro.config.mjs
└── package.json
```

## Search

Search is powered by [Pagefind](https://pagefind.app/) and works only against a
production build:

```bash
npm run build
npm run preview
```

The index is generated into `dist/pagefind/` from pages marked with
`data-pagefind-body` (blog posts and project detail pages). In `npm run dev`, the
search dialog explains that the index is generated at build time. Press `⌘K` /
`Ctrl+K` or `/` to open it.

## Deployment

Pushing to `main` runs `.github/workflows/pages-deploy.yml`:

1. `npm ci`
2. `npm run build` (Astro + Pagefind)
3. Upload `dist/` with `actions/upload-pages-artifact`
4. Deploy with `actions/deploy-pages`

The custom domain is kept in `public/CNAME` (`akgun.codes`), and the canonical site
URL is set in `astro.config.mjs`.

## Troubleshooting

- **A returning visitor still sees the old Jekyll design:** the old Chirpy theme
  registered a cache-first service worker at `/sw.min.js`. The new site ships a
  self-destructing `public/sw.min.js` that clears caches and unregisters itself,
  plus a small inline cleanup script in `BaseLayout.astro`. If you are testing on
  a browser that visited the old site, clear its service worker once via DevTools
  → Application → Service Workers → Unregister, and clear site data. Do not add a
  new service worker without removing the legacy cleanup.
- **A fresh deploy shows old content for a few minutes:** GitHub Pages serves
  HTML through Fastly with `Cache-Control: max-age=600`, and Cloudflare proxies
  it with `cf-cache-status: DYNAMIC`. Purging Cloudflare does not purge Fastly or
  browser caches. Wait up to 10 minutes, hard-refresh, or test in a private window.

- **Styles look stale after changing `astro.config.mjs`** (especially Expressive
  Code settings): clear the content/build cache and rebuild:

  ```bash
  npm run clean
  npm run build
  ```

- **Search is empty in development:** expected. Use `npm run build && npm run preview`.

## License

MIT — see [LICENSE](./LICENSE).
