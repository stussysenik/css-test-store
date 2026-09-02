/**
 * Test Templates
 *
 * Code generation templates for each recipe type.
 * Templates are filled from parsed intents to produce executable test code.
 */

import type { Assertion, TestIntent } from '../nlp/intents.js';

export type TargetFramework = 'vitest' | 'playwright' | 'jest';

export function generateTestCode(intent: TestIntent, framework: TargetFramework = 'vitest'): string {
  switch (framework) {
    case 'vitest':
      return generateVitest(intent);
    case 'playwright':
      return generatePlaywright(intent);
    case 'jest':
      return generateJest(intent);
    default:
      return generateVitest(intent);
  }
}

function generateVitest(intent: TestIntent): string {
  const imports = generateVitestImports(intent);
  const urlComment = intent.url ? `// URL: ${intent.url}\n` : '';
  const body = intent.assertions.map((a, i) => generateVitestAssertion(a, i)).join('\n\n');

  return `${imports}

${urlComment}describe('${escapeString(intent.name)}', () => {
${body}
});
`;
}

function generateVitestImports(intent: TestIntent): string {
  const recipes = new Set(intent.assertions.map((a) => a.recipe));
  const recipeImports = [...recipes].join(', ');

  let imports = `import { describe, it, expect } from 'vitest';\nimport { ${recipeImports} } from 'css-test-store';`;

  if (intent.assertions.some((a) => a.recipe === 'color')) {
    imports += `\nimport { JSDOM } from 'jsdom';`;
  }

  return imports;
}

function generateVitestAssertion(assertion: Assertion, index: number): string {
  const { recipe, elements, property, expected, operator, extras } = assertion;

  switch (recipe) {
    case 'overlap':
      return generateOverlapTest(index, elements, operator, extras);
    case 'color':
      return generateColorTest(index, elements, property, expected, operator);
    case 'truncation':
      return generateTruncationTest(index, elements, operator);
    case 'stacking':
      return generateStackingTest(index, elements, operator);
    case 'viewport':
      return generateViewportTest(index, elements, expected, operator);
    default:
    return `  // TODO: implement test for ${recipe}`;
  }
}

function generateOverlapTest(_index: number, elements: Assertion['elements'], operator: string, extras: Record<string, unknown>): string {
  const elA = elements[0]?.description || 'elementA';
  const elB = elements[1]?.description || 'elementB';
  const opts = extras.percent ? ', { percent: true }' : '';
  const passCheck = operator === 'is not' ? 'false' : 'true';

  return `  it('${elA} ${operator === 'is not' ? 'does not overlap' : 'overlaps'} ${elB}', () => {
    const elA = getEl('${elA}');
    const elB = getEl('${elB}');
    const result = overlap(elA, elB${opts});
    expect(result.pass).toBe(${passCheck});
  });`;
}

function generateColorTest(_index: number, elements: Assertion['elements'], property: string | undefined, expected: string | undefined, operator: string): string {
  const el = elements[0]?.description || 'element';
  const prop = property || 'color';
  const exp = expected || '#000000';
  const passCheck = operator === 'is not' ? 'false' : 'true';

  return `  it('${el} ${prop} ${operator} ${exp}', () => {
    const el = getEl('${el}');
    const result = color(el, { property: '${prop}', expected: '${exp}' });
    expect(result.pass).toBe(${passCheck});
  });`;
}

function generateTruncationTest(_index: number, elements: Assertion['elements'], operator: string): string {
  const el = elements[0]?.description || 'element';
  const passCheck = operator === 'is not' ? 'false' : 'true';

  return `  it('${el} ${operator === 'is not' ? 'is not' : 'is'} truncated with ellipsis', () => {
    const el = getEl('${el}');
    const result = truncation(el);
    expect(result.pass).toBe(${passCheck});
  });`;
}

function generateStackingTest(_index: number, elements: Assertion['elements'], operator: string): string {
  const elA = elements[0]?.description || 'elementA';
  const elB = elements[1]?.description || 'elementB';
  const passCheck = operator === 'is not' ? 'false' : 'true';

  return `  it('${elA} stacks ${operator === 'is not' ? 'below' : 'above'} ${elB}', () => {
    const elA = getEl('${elA}');
    const elB = getEl('${elB}');
    const result = stacking(elA, elB);
    expect(result.pass).toBe(${passCheck});
  });`;
}

function generateViewportTest(_index: number, elements: Assertion['elements'], expected: string | undefined, operator: string): string {
  const el = elements[0]?.description || 'element';
  const visibility = expected || 'fully';
  const passCheck = operator === 'is not' ? 'false' : 'true';

  return `  it('${el} is ${visibility} visible in viewport', () => {
    const el = getEl('${el}');
    const result = viewport(el);
    expect(result.pass).toBe(${passCheck});
    expect(result.data.visible).toBe('${visibility}');
  });`;
}

function generatePlaywright(intent: TestIntent): string {
  const body = intent.assertions.map((a, i) => generatePlaywrightAssertion(a, i)).join('\n\n');

  return `import { test, expect } from '@playwright/test';
import { cssTest } from 'css-test-store/playwright';

test('${escapeString(intent.name)}', async ({ page }) => {
  const css = cssTest(page);
${intent.url ? `  await page.goto('${intent.url}');` : '  // await page.goto(...);'}

${body}
});
`;
}

function generatePlaywrightAssertion(assertion: Assertion, _index: number): string {
  const { recipe, elements } = assertion;
  const elA = elements[0]?.selector || elements[0]?.description || 'selector-a';
  const elB = elements[1]?.selector || elements[1]?.description || 'selector-b';

  switch (recipe) {
    case 'overlap':
      return `  const result = await css.overlap(
    page.locator('${elA}'),
    page.locator('${elB}')
  );
  expect(result).toBe(true);`;
    case 'color':
      return `  const result = await css.color(page.locator('${elA}'), {
    property: '${assertion.property || 'color'}',
    expected: '${assertion.expected || '#000000'}'
  });
  expect(result).toBe(true);`;
    case 'truncation':
      return `  const result = await css.truncation(page.locator('${elA}'));
  expect(result).toBe(true);`;
    case 'stacking':
      return `  const result = await css.stacking(
    page.locator('${elA}'),
    page.locator('${elB}')
  );
  expect(result).toBe(true);`;
    case 'viewport':
      return `  const result = await css.viewport(page.locator('${elA}'));
  expect(result).toBe(true);`;
    default:
      return `  // TODO: ${recipe} assertion`;
  }
}

function generateJest(intent: TestIntent): string {
  const recipes = new Set(intent.assertions.map((a) => a.recipe));
  const recipeImports = [...recipes].join(', ');

  const body = intent.assertions.map((a, i) => generateJestAssertion(a, i)).join('\n\n');

  return `import { ${recipeImports} } from 'css-test-store';

describe('${escapeString(intent.name)}', () => {
  // Setup JSDOM
  document.body.innerHTML = \`
    <div id="test-fixture">
      <!-- Add your test HTML here -->
    </div>
  \`;

  const getEl = (sel: string) => document.querySelector(sel);

${body}
});
`;
}

function generateJestAssertion(assertion: Assertion, _index: number): string {
  const { recipe, elements, property, expected, operator } = assertion;
  const elA = elements[0]?.selector || '#elA';
  const elB = elements[1]?.selector || '#elB';
  const passCheck = operator === 'is not' ? 'false' : 'true';

  switch (recipe) {
    case 'overlap':
      return `  it('overlap test', () => {
    const result = overlap(getEl('${elA}'), getEl('${elB}'));
    expect(result.pass).toBe(${passCheck});
  });`;
    case 'color':
      return `  it('color test', () => {
    const result = color(getEl('${elA}'), { property: '${property || 'color'}', expected: '${expected || '#000'}' });
    expect(result.pass).toBe(${passCheck});
  });`;
    case 'truncation':
      return `  it('truncation test', () => {
    const result = truncation(getEl('${elA}'));
    expect(result.pass).toBe(${passCheck});
  });`;
    case 'stacking':
      return `  it('stacking test', () => {
    const result = stacking(getEl('${elA}'), getEl('${elB}'));
    expect(result.pass).toBe(${passCheck});
  });`;
    case 'viewport':
      return `  it('viewport test', () => {
    const result = viewport(getEl('${elA}'));
    expect(result.pass).toBe(${passCheck});
  });`;
    default:
      return `  // TODO: ${recipe}`;
  }
}

function escapeString(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}
