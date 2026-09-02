// Core recipes
export { overlap } from './recipes/overlap.js';
export { color } from './recipes/color.js';
export { truncation } from './recipes/truncation.js';
export { stacking } from './recipes/stacking.js';
export { viewport } from './recipes/viewport.js';

// Types
export type { Rect, RecipeResult, OverlapData, ColorData, TruncationData, StackingData, ViewportData } from './types.js';

// Generative test store — NLP composer
export { compose, interpret, generate } from './composer/index.js';
export type { ComposeOptions, ComposeResult } from './composer/index.js';
export type { TestIntent, Assertion, RecipeType, ElementRef } from './nlp/intents.js';
export type { TargetFramework } from './composer/templates.js';
