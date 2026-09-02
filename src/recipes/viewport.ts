import type { Rect, RecipeResult, ViewportData } from '../types.js';
import { getRect } from '../utils/rect.js';

export function viewport(el: { getBoundingClientRect(): Rect }): RecipeResult<ViewportData> {
  const rect = getRect(el);
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  const x1 = Math.max(0, rect.x);
  const y1 = Math.max(0, rect.y);
  const x2 = Math.min(vw, rect.x + rect.width);
  const y2 = Math.min(vh, rect.y + rect.height);

  const visibleWidth = x2 - x1;
  const visibleHeight = y2 - y1;

  if (visibleWidth <= 0 || visibleHeight <= 0) {
    return { pass: false, data: { visible: 'none', ratio: 0 } };
  }

  const visibleArea = visibleWidth * visibleHeight;
  const totalArea = rect.width * rect.height;
  const ratio = totalArea > 0 ? visibleArea / totalArea : 0;

  const visible: 'fully' | 'partially' = ratio >= 0.99 ? 'fully' : 'partially';

  return {
    pass: visible === 'fully',
    data: { visible, ratio: Math.round(ratio * 100) / 100 },
  };
}
