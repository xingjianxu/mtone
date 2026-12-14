# FileManager Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Deliver #353 with a usable and documented embeddable file browser.
**Architecture:** Keep entries application-owned, derive safe navigation from stable IDs, and keep transient UI state local. Reuse Tree, DataTable, SplitterLayout, Drawer, Breadcrumb, Upload and Dialog.
**Tech Stack:** React, TypeScript, mtone CSS, Vitest, Playwright.
**Spec:** docs/superpowers/specs/2026-12-15-file-manager-design.md

## Global Constraints
Do not add dependencies, automatically fetch previews, publish npm, or perform storage operations without an adapter.

## Review Focus
Folder deletion or stale entries; nested move cycles; filter hiding selection; retry targeting the wrong location; keyboard focus and overflow in nested narrow hosts.

- [x] Add package-facing unit tests for filtering, safe moves, confirmation and conditional actions in tests/file-manager.test.tsx. Verify red.
- [x] Implement FileManager and its index/helpers with optional, typed operations, local sorting and navigation, responsive layouts, a tested filename form and scoped uploads.
- [x] Add an interactive docs example and catalog; regenerate both llms references. Add an actual docs browser fixture for container layout and actions.
- [ ] Verify the targeted exact candidate, merge only on success, then verify Pages and both served llms files. No npm release.
