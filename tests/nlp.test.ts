import { describe, it, expect } from 'vitest';
import { interpret } from '../src/composer/index.ts';
import { compose } from '../src/composer/index.ts';

describe('NLP Parser', () => {
  describe('recipe detection', () => {
    it('detects overlap from "overlaps"', () => {
      const intent = interpret('The red highlight overlaps the text');
      expect(intent.assertions[0].recipe).toBe('overlap');
    });

    it('detects overlap from "intersect"', () => {
      const intent = interpret('The modal intersects the button');
      expect(intent.assertions[0].recipe).toBe('overlap');
    });

    it('detects color from "background is"', () => {
      const intent = interpret('Button background is #ff0000');
      expect(intent.assertions[0].recipe).toBe('color');
    });

    it('detects color from "color"', () => {
      const intent = interpret('The heading color is blue');
      expect(intent.assertions[0].recipe).toBe('color');
    });

    it('detects truncation from "truncates"', () => {
      const intent = interpret('The heading text truncates with ellipsis');
      expect(intent.assertions[0].recipe).toBe('truncation');
    });

    it('detects stacking from "stacks above"', () => {
      const intent = interpret('The tooltip stacks above the button');
      expect(intent.assertions[0].recipe).toBe('stacking');
    });

    it('detects stacking from "z-index"', () => {
      const intent = interpret('The modal has higher z-index than the overlay');
      expect(intent.assertions[0].recipe).toBe('stacking');
    });

    it('detects viewport from "visible"', () => {
      const intent = interpret('The hero section is visible in viewport');
      expect(intent.assertions[0].recipe).toBe('viewport');
    });

    it('detects viewport from "off-screen"', () => {
      const intent = interpret('The sidebar is off-screen');
      expect(intent.assertions[0].recipe).toBe('viewport');
    });
  });

  describe('element extraction', () => {
    it('extracts two elements for overlap', () => {
      const intent = interpret('The highlight overlaps the paragraph');
      const elements = intent.assertions[0].elements;
      expect(elements.length).toBeGreaterThanOrEqual(2);
      expect(elements[0].description).toContain('highlight');
      expect(elements[1].description).toContain('paragraph');
    });

    it('extracts quoted selectors', () => {
      const intent = interpret('".red-mark" overlaps ".text-line"');
      const elements = intent.assertions[0].elements;
      expect(elements[0].selector).toBe('.red-mark');
      expect(elements[1].selector).toBe('.text-line');
    });
  });

  describe('property detection', () => {
    it('detects background-color from "background"', () => {
      const intent = interpret('The button background is red');
      expect(intent.assertions[0].property).toBe('background-color');
    });

    it('detects color from "text color"', () => {
      const intent = interpret('The label text color is #333');
      expect(intent.assertions[0].property).toBe('color');
    });
  });

  describe('expected value detection', () => {
    it('detects hex colors', () => {
      const intent = interpret('The badge background is #34d399');
      expect(intent.assertions[0].expected).toBe('#34d399');
    });

    it('detects named colors', () => {
      const intent = interpret('The error text color is red');
      expect(intent.assertions[0].expected).toBe('red');
    });

    it('detects viewport visibility states', () => {
      const intent = interpret('The modal is fully visible');
      expect(intent.assertions[0].expected).toBe('fully');
    });
  });

  describe('operator detection', () => {
    it('defaults to "is" operator', () => {
      const intent = interpret('The button is red');
      expect(intent.assertions[0].operator).toBe('is');
    });

    it('detects "is not" operator', () => {
      const intent = interpret('The overlay is not visible');
      expect(intent.assertions[0].operator).toBe('is not');
    });
  });

  describe('multi-assertion parsing', () => {
    it('parses multiple assertions separated by "and"', () => {
      const intent = interpret('The highlight overlaps the text and the highlight color is red');
      expect(intent.assertions.length).toBe(2);
      expect(intent.assertions[0].recipe).toBe('overlap');
      expect(intent.assertions[1].recipe).toBe('color');
    });
  });
});

describe('Composer', () => {
  it('generates vitest code by default', () => {
    const result = compose('The red highlight overlaps the text');
    expect(result.framework).toBe('vitest');
    expect(result.code).toContain('describe(');
    expect(result.code).toContain('overlap(');
  });

  it('generates playwright code when specified', () => {
    const result = compose('Button background is #ff0000', { framework: 'playwright' });
    expect(result.framework).toBe('playwright');
    expect(result.code).toContain('@playwright/test');
    expect(result.code).toContain('cssTest');
  });

  it('generates jest code when specified', () => {
    const result = compose('The tooltip stacks above the button', { framework: 'jest' });
    expect(result.framework).toBe('jest');
    expect(result.code).toContain('describe(');
    expect(result.code).toContain('stacking(');
  });

  it('includes URL when provided', () => {
    const result = compose('The modal is visible', { url: 'https://example.com' });
    expect(result.code).toContain('https://example.com');
  });

  it('generates unique test names from input', () => {
    const result = compose('The card overlaps the footer');
    expect(result.intent.name).toContain('card');
    expect(result.intent.name).toContain('footer');
  });
});

describe('Edge cases', () => {
  it('handles empty-ish input gracefully', () => {
    const intent = interpret('test something');
    expect(intent.assertions.length).toBeGreaterThanOrEqual(0);
  });

  it('handles complex real-world descriptions', () => {
    const intent = interpret(
      'The red annotation mark overlaps the first text line and its background color is #ff3d3d'
    );
    expect(intent.assertions.length).toBe(2);
    expect(intent.assertions[0].recipe).toBe('overlap');
    expect(intent.assertions[1].recipe).toBe('color');
    expect(intent.assertions[1].expected).toBe('#ff3d3d');
  });
});
