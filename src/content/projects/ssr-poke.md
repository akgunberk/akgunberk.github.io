---
title: SSR Poke
description: A Nuxt SSR experiment that renders Pokémon details from a subdomain, built to explore server rendering, routing, and cached API data.
year: 2024
stack: [Nuxt, Vue, SSR]
repo: https://github.com/akgunberk/ssr-poke
status: shipped
accent: green
order: 4
---

## What it is

A small Nuxt application that resolves a Pokémon from a subdomain and renders its
details on the server. A playground for SSR, route handling, and API caching.

## Why I built it

I wanted a concrete project for understanding what actually happens between a
request and the first paint in a server-rendered Vue app.

## Notes

The fun constraint was keeping the page useful without client-side JavaScript:
the first response already contains the content, and hydration only adds the
interactive bits.
