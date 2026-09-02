# css-test-store

**Generative CSS test store** — write visual behavior assertions in natural language, compose executable test code.

## Quick Start

```bash
npm install css-test-store
```

### Natural Language → Test Code

```ts
import { compose } from 'css-test-store';

const { code } = compose("The red highlight overlaps the text");
console.log(code);
```

Output:
```ts
import { describe, it, expect } from 'vitest';
import { overlap } from 'css-test-store';

describe('The red highlight overlaps the text', () => {
  it('red highlight overlaps text', () => {
    const elA = getEl('red highlight');
    const elB = getEl('text');
    const result = overlap(elA, elB);
    expect(result.pass).toBe(true);
  });
});
```

### CLI

```bash
# Generate vitest code
css-test compose "Button background is #ff0000"

# Generate playwright code
css-test compose "Modal is visible in viewport" --framework playwright --url https://mysite.com

# Parse to structured intent (JSON)
css-test interpret "Tooltip stacks above button"
```

## Supported Recipes

| Recipe | Description | NL Keywords |
|--------|-------------|-------------|
| `overlap` | Detect bounding rect intersection | overlaps, intersects, touches, covers, collision |
| `color` | Assert computed color values | color, background, bg, fill, stroke, hex, rgb |
| `truncation` | Verify text truncation with ellipsis | truncates, ellipsis, overflow, clamp, clip |
| `stacking` | Assert z-index ordering | stacks, above, below, z-index, front, behind |
| `viewport` | Check element visibility in viewport | visible, off-screen, in view, viewport |

## Multi-Assertion Composition

```ts
compose("The highlight overlaps the text and its background color is #ff3d3d");
// Generates: describe() with two assertion blocks
```

## Framework Support

- **Vitest** (default) — unit/integration tests with jsdom
- **Playwright** — E2E tests with `cssTest(page)` adapter
- **Jest** — compatible with jsdom environment

## Core API

```ts
// Parse NL to structured intent
import { interpret } from 'css-test-store';
const intent = interpret("Button is red");
// { name: "...", assertions: [{ recipe: "color", elements: [...], ... }] }

// Generate code from intent
import { generate } from 'css-test-store';
const code = generate(intent, 'playwright');

// Direct recipe usage
import { overlap, color, truncation, stacking, viewport } from 'css-test-store';
const result = overlap(elA, elB);
if (result.pass) { /* elements intersect */ }
```

## Recipe Results

Every recipe returns a structured result:

```ts
interface RecipeResult<T> {
  pass: boolean;
  data: T;
}

// overlap → { intersection: Rect | null, percent?: number }
// color → { actual: string, expected: string }
// truncation → { truncated: boolean, reason?: string }
// stacking → { above: Element, below: Element, reason?: string }
// viewport → { visible: 'fully' | 'partially' | 'none', ratio: number }
```

## Playwright Integration

```ts
import { test, expect } from '@playwright/test';
import { cssTest } from 'css-test-store/playwright';

test('annotation overlaps text', async ({ page }) => {
  const css = cssTest(page);
  await page.goto('https://myapp.com');

  const result = await css.overlap(
    page.locator('.annotation'),
    page.locator('.text-line')
  );
  expect(result).toBe(true);
});
```

## License

MIT
