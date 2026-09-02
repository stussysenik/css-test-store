import type { Rect, RecipeResult, ColorData } from '../types.js';
import { normalizeColor } from '../utils/color.js';

export interface ColorOptions {
  property?: string;
  expected: string;
}

export function color(
  el: HTMLElement,
  opts: ColorOptions
): RecipeResult<ColorData> {
  const prop = opts.property ?? 'color';
  const computed = getComputedStyle(el).getPropertyValue(prop).trim();
  const actual = normalizeColor(computed);
  const expected = normalizeColor(opts.expected);

  return {
    pass: actual === expected,
    data: { actual, expected },
  };
}
