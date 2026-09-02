import type { Rect } from '../types.js';

export function getRect(el: { getBoundingClientRect(): Rect }): Rect {
  return el.getBoundingClientRect();
}
