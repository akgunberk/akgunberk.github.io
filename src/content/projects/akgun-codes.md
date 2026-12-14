---
title: akgun.codes
description: "My personal site and writing archive: a terminal-flavored Astro build with Markdown authoring, static search, RSS, and zero CMS."
year: 2026
stack: [Astro, TypeScript, Tailwind CSS, Pagefind]
repo: https://github.com/akgunberk/akgunberk.github.io
live: https://akgun.codes
status: active
accent: cyan
order: 3
---

## What it is

The site you are reading. A static Astro build that turns plain Markdown files into
a blog, project index, tag archive, and RSS feed — with no CMS and no database.

## Why I rebuilt it

The previous version was a Jekyll theme. It worked, but the design was generic and
every customization meant fighting someone else's layout. This version is built
from scratch around a terminal-inspired design system, with authoring kept as simple
as possible.

## Notes

Posts are Markdown files with typed frontmatter, validated by Zod at build time.
Search is generated statically by Pagefind, and the whole thing deploys to GitHub
Pages with a single workflow.
