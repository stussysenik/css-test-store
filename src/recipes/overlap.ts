import type { Rect, RecipeResult, OverlapData } from '../types.js';
import { getRect } from '../utils/rect.js';

export interface OverlapOptions {
  percent?: boolean;
}

export function overlap(
  elA: { getBoundingClientRect(): Rect },
  elB: { getBoundingClientRect(): Rect },
  opts: OverlapOptions = {}
): RecipeResult<OverlapData> {
  const rectA = getRect(elA);
  const rectB = getRect(elB);

  const x1 = Math.max(rectA.x, rectB.x);
  const y1 = Math.max(rectA.y, rectB.y);
  const x2 = Math.min(rectA.x + rectA.width, rectB.x + rectB.width);
  const y2 = Math.min(rectA.y + rectA.height, rectB.y + rectB.height);

  const width = x2 - x1;
  const height = y2 - y1;

  if (width <= 0 || height <= 0) {
    return { pass: false, data: { intersection: null } };
  }

  const intersection: Rect = { x: x1, y: y1, width, height };
  const data: OverlapData = { intersection };

  if (opts.percent) {
    const areaA = rectA.width * rectA.height;
    const areaB = rectB.width * rectB.height;
    const smallerArea = Math.min(areaA, areaB);
    data.percent = smallerArea > 0 ? (width * height) / smallerArea : 0;
  }

  return { pass: true, data };
}
