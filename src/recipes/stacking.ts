import type { ElementLike, RecipeResult, StackingData } from '../types.js';

function getZIndex(el: ElementLike): number {
  if (!el.getComputedStyle) return 0;
  const z = el.getComputedStyle('z-index');
  const n = parseInt(z, 10);
  return isNaN(n) ? 0 : n;
}

export function stacking(
  elA: ElementLike,
  elB: ElementLike
): RecipeResult<StackingData> {
  const zA = getZIndex(elA);
  const zB = getZIndex(elB);

  if (zA === zB) {
    return {
      pass: false,
      data: {
        above: null,
        below: null,
        reason: 'equal-z-index',
      },
    };
  }

  const above = zA > zB ? elA : elB;
  const below = zA > zB ? elB : elA;

  return {
    pass: true,
    data: { above, below },
  };
}
