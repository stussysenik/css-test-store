# CSS Test Store — Tasks

## Implementation

- [ ] **Task 1: Project scaffold** — package.json, tsconfig, vitest config, directory structure (`src/recipes/`, `src/utils/`, `src/adapters/`)
- [ ] **Task 2: DX utility layer** — `getRect()`, `getStyle()`, `normalizeColor()` helpers that work with both DOM elements and Playwright Locators
- [ ] **Task 3: `overlap` recipe** — rect intersection with optional percentage
- [ ] **Task 4: `color` recipe** — computed color reading with hex/rgb/hsl normalization
- [ ] **Task 5: `truncation` recipe** — ellipsis + overflow detection
- [ ] **Task 6: `stacking` recipe** — z-index comparison
- [ ] **Task 7: `viewport` recipe** — IntersectionObserver-style visibility ratio
- [ ] **Task 8: Playwright adapter** — thin wrapper that bridges `Locator` API to the framework-agnostic core
- [ ] **Task 9: Red overlap integration test** — write a real test against `clean-writer.mxzou.com` that asserts the red highlight overlaps the text it annotates
- [ ] **Task 10: Export surface** — `index.ts` with curated public API, recipe composability

## Gates

- Each recipe: vitest unit test green
- Playwright adapter: runs against a real page, assertions pass/fail correctly
- Red overlap test: passes against live `clean-writer.mxzou.com`
