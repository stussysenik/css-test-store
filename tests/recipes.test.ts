import { describe, it, expect } from 'vitest';
import { JSDOM } from 'jsdom';
import { overlap } from '../src/recipes/overlap.ts';
import { color } from '../src/recipes/color.ts';
import { truncation } from '../src/recipes/truncation.ts';
import { stacking } from '../src/recipes/stacking.ts';
import { viewport } from '../src/recipes/viewport.ts';

const dom = new JSDOM('<!DOCTYPE html><body></body>', {
  pretendToBeVisual: true,
});

describe('overlap', () => {
  it('detects overlapping elements', () => {
    const elA = {
      getBoundingClientRect: () => ({ x: 0, y: 0, width: 100, height: 50 }),
    };
    const elB = {
      getBoundingClientRect: () => ({ x: 50, y: 25, width: 100, height: 50 }),
    };
    const result = overlap(elA, elB);
    expect(result.pass).toBe(true);
    expect(result.data.intersection).toEqual({ x: 50, y: 25, width: 50, height: 25 });
  });

  it('detects non-overlapping elements', () => {
    const elA = {
      getBoundingClientRect: () => ({ x: 0, y: 0, width: 100, height: 50 }),
    };
    const elB = {
      getBoundingClientRect: () => ({ x: 200, y: 200, width: 100, height: 50 }),
    };
    const result = overlap(elA, elB);
    expect(result.pass).toBe(false);
    expect(result.data.intersection).toBeNull();
  });

  it('calculates overlap percentage', () => {
    const elA = {
      getBoundingClientRect: () => ({ x: 0, y: 0, width: 100, height: 100 }),
    };
    const elB = {
      getBoundingClientRect: () => ({ x: 50, y: 50, width: 100, height: 100 }),
    };
    const result = overlap(elA, elB, { percent: true });
    expect(result.pass).toBe(true);
    expect(result.data.percent).toBe(0.25);
  });
});

describe('color', () => {
  it('matches rgb colors', () => {
    const el = dom.window.document.createElement('div');
    el.style.color = 'rgb(255, 0, 0)';
    dom.window.document.body.appendChild(el);

    const result = color(el, { property: 'color', expected: 'rgb(255, 0, 0)' });
    expect(result.pass).toBe(true);
    expect(result.data.actual).toBe(result.data.expected);
  });

  it('normalizes hex to rgb', () => {
    const el = dom.window.document.createElement('div');
    el.style.color = 'rgb(255, 0, 0)';
    dom.window.document.body.appendChild(el);

    const result = color(el, { property: 'color', expected: '#ff0000' });
    expect(result.pass).toBe(true);
  });
});

describe('truncation', () => {
  it('passes when element has ellipsis and overflow hidden', () => {
    const el = dom.window.document.createElement('div');
    el.style.textOverflow = 'ellipsis';
    el.style.overflow = 'hidden';
    el.style.whiteSpace = 'nowrap';
    el.style.width = '100px';
    dom.window.document.body.appendChild(el);

    const result = truncation(el);
    expect(result.pass).toBe(true);
  });

  it('fails when missing ellipsis', () => {
    const el = dom.window.document.createElement('div');
    el.style.overflow = 'hidden';
    dom.window.document.body.appendChild(el);

    const result = truncation(el);
    expect(result.pass).toBe(false);
    expect(result.data.reason).toBe('missing-css-properties');
  });
});

describe('stacking', () => {
  it('identifies correct stacking order', () => {
    const elA = {
      getBoundingClientRect: () => ({ x: 0, y: 0, width: 100, height: 50 }),
      getComputedStyle: (p: string) => p === 'z-index' ? '10' : '',
    };
    const elB = {
      getBoundingClientRect: () => ({ x: 0, y: 0, width: 100, height: 50 }),
      getComputedStyle: (p: string) => p === 'z-index' ? '5' : '',
    };
    const result = stacking(elA, elB);
    expect(result.pass).toBe(true);
    expect(result.data.above).toBe(elA);
    expect(result.data.below).toBe(elB);
  });

  it('reports equal z-index as failure', () => {
    const elA = {
      getBoundingClientRect: () => ({ x: 0, y: 0, width: 100, height: 50 }),
      getComputedStyle: () => '5',
    };
    const elB = {
      getBoundingClientRect: () => ({ x: 0, y: 0, width: 100, height: 50 }),
      getComputedStyle: () => '5',
    };
    const result = stacking(elA, elB);
    expect(result.pass).toBe(false);
    expect(result.data.reason).toBe('equal-z-index');
  });
});

function setViewport(w: number, h: number) {
  Object.defineProperty(globalThis.window, 'innerWidth', { value: w, configurable: true });
  Object.defineProperty(globalThis.window, 'innerHeight', { value: h, configurable: true });
}

describe('viewport', () => {
  it('detects fully visible element', () => {
    setViewport(1920, 1080);

    const el = {
      getBoundingClientRect: () => ({ x: 100, y: 100, width: 200, height: 100 }),
    };
    const result = viewport(el);
    expect(result.pass).toBe(true);
    expect(result.data.visible).toBe('fully');
    expect(result.data.ratio).toBe(1);
  });

  it('detects off-screen element', () => {
    setViewport(1920, 1080);

    const el = {
      getBoundingClientRect: () => ({ x: 3000, y: 3000, width: 100, height: 100 }),
    };
    const result = viewport(el);
    expect(result.pass).toBe(false);
    expect(result.data.visible).toBe('none');
    expect(result.data.ratio).toBe(0);
  });

  it('detects partially visible element', () => {
    setViewport(1920, 1080);

    const el = {
      getBoundingClientRect: () => ({ x: 1800, y: 100, width: 200, height: 100 }),
    };
    const result = viewport(el);
    expect(result.pass).toBe(false);
    expect(result.data.visible).toBe('partially');
    expect(result.data.ratio).toBeGreaterThan(0);
    expect(result.data.ratio).toBeLessThan(1);
  });
});
