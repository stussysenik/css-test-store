# CSS Test Store — Proposal

## Why

Visual regressions slip through unit and integration tests because those tests assert behavior, not appearance. A button click handler passes whether the button is invisible, overlapped, or off-screen. We need a system that asserts **visual behavior** — overlap, color, truncation, stacking, position — as first-class testable facts.

The immediate target: `clean-writer.mxzou.com` has a red overlapping highlight feature (text annotation markup that visually overlaps the base text). This is the first recipe — a reusable pattern for asserting that one element visually overlaps another with a specific color.

## What Changes

A new package — `css-test-store` — that provides:

1. **Recipes** — a gallery of reusable visual assertion patterns (`overlap`, `color`, `truncation`, `stacking`, `viewport-visible`). Each recipe is a function that takes element references and returns a structured result (`pass | fail` + evidence).
2. **DX utilities** — thin helpers over `getComputedStyle`, `getBoundingClientRect`, and `IntersectionObserver` that make writing visual assertions feel like writing unit tests. No boilerplate.
3. **Runner integration** — adapters for Playwright (primary) and Vitest+JSDOM (lightweight). Recipes are framework-agnostic; adapters bridge to the test runner.

## Capabilities

- Assert element A overlaps element B (pixel-level rect intersection)
- Assert an element's computed color matches an expected value
- Assert text is truncated (ellipsis applied, overflow hidden)
- Assert z-index stacking order between two elements
- Assert an element is fully/partially within the viewport
- Composable: recipes chain (`overlap` + `color` on the same pair)
- Great DX: single-line assertions, clear failure messages with evidence

## Non-goals

- Screenshot diffing (Percy/Chromatic territory) — we assert computed values, not pixels
- Full layout engine — we read the browser's own computed values, don't recompute
- Cross-browser normalization — Playwright handles browser differences; we read what the browser reports
- Visual design system enforcement (token checking) — that's a separate concern

## Decision Dependencies

None — greenfield. Standing approval applies: this is infrastructure the product needs to ship visual features with confidence.
