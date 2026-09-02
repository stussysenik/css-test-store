import type { ElementLike, Rect } from '../types.js';
import { overlap } from '../recipes/overlap.js';
import { color, type ColorOptions } from '../recipes/color.js';
import { truncation } from '../recipes/truncation.js';
import { stacking } from '../recipes/stacking.js';
import { viewport } from '../recipes/viewport.js';

type LocatorLike = {
  boundingBox(): Promise<Rect | null>;
  evaluate<T>(fn: (el: HTMLElement) => T): Promise<T>;
};

export interface PlaywrightCSS {
  overlap(elA: LocatorLike, elB: LocatorLike, opts?: { percent?: boolean }): Promise<boolean>;
  color(el: LocatorLike, opts: ColorOptions): Promise<boolean>;
  truncation(el: LocatorLike): Promise<boolean>;
  stacking(elA: LocatorLike, elB: LocatorLike): Promise<boolean>;
  viewport(el: LocatorLike): Promise<boolean>;
}

export function cssTest(locator: LocatorLike): PlaywrightCSS {
  return {
    async overlap(elA, elB, opts) {
      const rectA = await elA.boundingBox();
      const rectB = await elB.boundingBox();
      if (!rectA || !rectB) return false;
      const result = overlap(
        { getBoundingClientRect: () => rectA },
        { getBoundingClientRect: () => rectB },
        opts
      );
      return result.pass;
    },

    async color(el, opts) {
      const result = await el.evaluate((node) => {
        const computed = getComputedStyle(node).getPropertyValue(opts.property ?? 'color').trim();
        return computed;
      });
      const colorResult = color({ getComputedStyle: () => ({ getPropertyValue: () => result }) } as unknown as HTMLElement, opts);
      return colorResult.pass;
    },

    async truncation(el) {
      return el.evaluate((node) => {
        const style = getComputedStyle(node);
        if (style.textOverflow !== 'ellipsis') return false;
        if (style.overflow !== 'hidden') return false;
        return node.scrollWidth > node.clientWidth;
      });
    },

    async stacking(elA, elB) {
      const [zA, zB] = await Promise.all([
        elA.evaluate((n) => parseInt(getComputedStyle(n).zIndex, 10) || 0),
        elB.evaluate((n) => parseInt(getComputedStyle(n).zIndex, 10) || 0),
      ]);
      return zA > zB;
    },

    async viewport(el) {
      const rect = await el.boundingBox();
      if (!rect) return false;
      const vw = 1920;
      const vh = 1080;
      const x1 = Math.max(0, rect.x);
      const y1 = Math.max(0, rect.y);
      const x2 = Math.min(vw, rect.x + rect.width);
      const y2 = Math.min(vh, rect.y + rect.height);
      return (x2 - x1) > 0 && (y2 - y1) > 0;
    },
  };
}
