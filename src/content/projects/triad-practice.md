---
title: Triad Practice
description: A small Vue app that cycles through chords at a set tempo, so you practice progressions in random order instead of memorized shapes.
year: 2026
stack: [Vue, TypeScript, Vite]
repo: https://github.com/akgunberk/triad-practice
status: active
accent: green
order: 1
---

## What it is

An exercise tool for guitar practice. Pick a set of chords, set a tempo, and the app
randomly switches between them so your hands have to find the shape instead of
running the same progression on autopilot.

## Why I built it

I wanted a metronome that could also surprise me. Most chord trainers are either
too rigid or too gamified; this one stays small and gets out of the way.

## Notes

The interesting part is the state machine around timing: keeping the tempo stable
while the UI re-renders, and making the random order feel musical rather than
chaotic.
