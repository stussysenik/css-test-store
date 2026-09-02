/**
 * Composer — NLP to Test Code
 *
 * Main entry point for the generative test store.
 * Parses natural language and composes executable test code.
 */

import { parse } from '../nlp/parser.js';
import { generateTestCode, type TargetFramework } from './templates.js';
import type { TestIntent } from '../nlp/intents.js';

export interface ComposeOptions {
  framework?: TargetFramework;
  url?: string;
}

export interface ComposeResult {
  intent: TestIntent;
  code: string;
  framework: TargetFramework;
}

/**
 * Compose natural language into executable test code.
 *
 * @example
 *   compose("The red highlight overlaps the text")
 *   compose("Button background is #ff0000", { framework: 'playwright' })
 *   compose("Modal is visible in viewport and tooltip stacks above button")
 */
export function compose(input: string, options: ComposeOptions = {}): ComposeResult {
  const framework = options.framework ?? 'vitest';
  const intent = parse(input);

  if (options.url) {
    intent.url = options.url;
  }

  const code = generateTestCode(intent, framework);

  return { intent, code, framework };
}

/**
 * Parse natural language into a structured intent (without code generation).
 * Useful for inspection, debugging, or custom code generation.
 */
export function interpret(input: string): TestIntent {
  return parse(input);
}

/**
 * Generate test code from a pre-parsed intent.
 */
export function generate(intent: TestIntent, framework: TargetFramework = 'vitest'): string {
  return generateTestCode(intent, framework);
}

export type { TestIntent, Assertion, RecipeType, ElementRef } from '../nlp/intents.js';
export type { TargetFramework } from './templates.js';
