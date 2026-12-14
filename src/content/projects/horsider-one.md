---
title: Horsider One
description: A horse racing simulator in TypeScript — a sandbox for modelling race state, probability, and the knobs that make a race feel unpredictable.
year: 2025
stack: [TypeScript, Simulation, Node.js]
repo: https://github.com/akgunberk/horsider-one
status: active
accent: amber
order: 2
---

## What it is

A simulator for horse racing, built as an excuse to model a system with a lot of
moving parts: form, pace, stamina, and the tiny random events that decide a race.

## Why I built it

I like games that are really spreadsheets wearing a costume. This one lets me tune
the numbers until the results feel believable — not fair, just believable.

## Notes

The core loop is deliberately deterministic where it can be and stochastic where it
should be, so a race can be replayed and debugged without losing the surprise.
