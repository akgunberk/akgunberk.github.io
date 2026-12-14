---
title: Triangle
description: An interactive triangle component built with React and TypeScript — a small exercise in geometry, pointer events, and honest component state.
year: 2023
stack: [React, TypeScript, SVG]
repo: https://github.com/akgunberk/triangle
status: shipped
accent: cyan
order: 5
---

## What it is

A draggable, resizable triangle rendered as an SVG. Built as a focused exercise in
geometry and pointer interaction rather than a full application.

## Why I built it

Constraints are useful. A triangle is simple enough to reason about completely, but
still exposes the awkward parts of dragging and resizing in the browser.

## Notes

The component keeps its geometry in a single source of truth, so the rendered shape
and the interaction state cannot drift apart.
