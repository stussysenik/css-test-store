/**
 * NLP Intent System
 *
 * Natural language descriptions are parsed into structured intents
 * that the composer turns into executable test code.
 */

export type RecipeType = 'overlap' | 'color' | 'truncation' | 'stacking' | 'viewport';

export interface ElementRef {
  selector?: string;
  description: string;
  modifiers: string[];
}

export interface Assertion {
  recipe: RecipeType;
  elements: ElementRef[];
  property?: string;
  expected?: string;
  operator: 'is' | 'is not' | 'equals' | 'contains' | 'greater than' | 'less than';
  extras: Record<string, unknown>;
}

export interface TestIntent {
  name: string;
  url?: string;
  assertions: Assertion[];
  raw: string;
}

// Keyword maps for intent classification
export const RECIPE_KEYWORDS: Record<RecipeType, string[]> = {
  overlap: ['overlap', 'overlaps', 'overlapping', 'intersect', 'intersects', 'collision', 'collide', 'touch', 'cover', 'covers'],
  color: ['color', 'colour', 'background', 'bg', 'foreground', 'text color', 'fill', 'stroke', 'hex', 'rgb', 'hsl', 'red', 'blue', 'green', 'yellow', 'black', 'white', 'gray', 'grey', 'purple', 'orange', 'pink', 'transparent'],
  truncation: ['truncat', 'ellipsis', 'overflow', 'clip', 'clamp', 'line clamp', 'cut off'],
  stacking: ['stack', 'z-index', 'z index', 'above', 'below', 'over', 'under', 'layer', 'front', 'behind'],
  viewport: ['visible', 'in view', 'viewport', 'screen', 'scroll', 'off-screen', 'off screen'],
};

export const PROPERTY_KEYWORDS: Record<string, string[]> = {
  'background-color': ['background', 'bg', 'background-color'],
  'color': ['text color', 'foreground', 'font color', 'color'],
  'border-color': ['border', 'border-color'],
  'outline-color': ['outline', 'outline-color'],
  'fill': ['fill'],
  'stroke': ['stroke'],
};

export const OPERATOR_KEYWORDS = {
  'is': ['is', 'should be', 'equals', 'equal to'],
  'is not': ['is not', "isn't", 'should not be', "shouldn't be"],
  'equals': ['equals', 'equal to', 'is'],
  'contains': ['contains', 'includes', 'has'],
  'greater than': ['greater than', 'more than', 'above', 'exceeds', 'over'],
  'less than': ['less than', 'fewer than', 'below', 'under'],
};

export const ELEMENT_DESCRIPTIONS: Record<string, string[]> = {
  'button': ['button', 'btn', 'cta', 'submit', 'action'],
  'heading': ['heading', 'title', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header'],
  'link': ['link', 'anchor', 'href', 'a tag'],
  'image': ['image', 'img', 'picture', 'photo', 'avatar'],
  'text': ['text', 'paragraph', 'span', 'label', 'copy'],
  'input': ['input', 'field', 'textbox', 'textarea', 'form field'],
  'modal': ['modal', 'dialog', 'popup', 'overlay', 'lightbox'],
  'card': ['card', 'tile', 'panel'],
  'list': ['list', 'ul', 'ol', 'menu', 'nav'],
  'table': ['table', 'grid', 'data'],
  'badge': ['badge', 'tag', 'pill', 'chip'],
  'tooltip': ['tooltip', 'popover', 'hint'],
};
