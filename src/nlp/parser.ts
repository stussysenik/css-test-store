/**
 * NLP Parser
 *
 * Converts natural language test descriptions into structured TestIntent objects.
 *
 * Example inputs:
 *   "The red highlight overlaps the text"
 *   "Button background is #ff0000"
 *   "Modal is visible in viewport"
 *   "Heading text truncates with ellipsis when too long"
 *   "Tooltip stacks above the button"
 */

import {
  RecipeType,
  Assertion,
  TestIntent,
  ElementRef,
  RECIPE_KEYWORDS,
  PROPERTY_KEYWORDS,
  OPERATOR_KEYWORDS,
} from './intents.js';

export function parse(input: string): TestIntent {
  const raw = input.trim();
  const sentences = splitSentences(raw);

  const intent: TestIntent = {
    name: generateTestName(raw),
    assertions: [],
    raw,
  };

  for (const sentence of sentences) {
    const assertion = parseSentence(sentence);
    if (assertion) {
      intent.assertions.push(assertion);
    }
  }

  return intent;
}

function splitSentences(input: string): string[] {
  // Split on sentence boundaries, but be careful not to break CSS selectors
  // like ".class" or "#id" that contain dots
  const result: string[] = [];
  let current = '';
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    // Check for sentence-ending punctuation (but not dots in selectors)
    if (ch === '.' && !isSelectorDot(input, i)) {
      if (current.trim()) result.push(current.trim());
      current = '';
      i++;
      continue;
    }

    if (ch === '!' || ch === '?' || ch === ';') {
      current += ch;
      if (current.trim()) result.push(current.trim());
      current = '';
      i++;
      continue;
    }

    // Check for conjunctions that split assertions
    const rest = input.slice(i).toLowerCase();
    if (rest.startsWith('and ') || rest.startsWith('then ') || rest.startsWith('also ')) {
      if (current.trim()) result.push(current.trim());
      current = '';
      i += rest.indexOf(' ') + 1;
      continue;
    }

    current += ch;
    i++;
  }

  if (current.trim()) result.push(current.trim());
  return result.filter(Boolean);
}

function isSelectorDot(input: string, pos: number): boolean {
  // A dot is part of a selector if it's preceded by a quote or followed by a class name
  const prev = pos > 0 ? input[pos - 1] : '';
  const next = pos < input.length - 1 ? input[pos + 1] : '';
  // Quote before dot means selector: ".class"
  if (prev === '"' || prev === "'") return true;
  // Letter after dot means selector: .classname
  if (/[a-zA-Z_-]/.test(next)) return true;
  return false;
}

function parseSentence(sentence: string): Assertion | null {
  const lower = sentence.toLowerCase();

  // Detect recipe type
  const recipe = detectRecipe(lower);
  if (!recipe) return null;

  // Detect operator
  const operator = detectOperator(lower);

  // Detect property (for color recipe) - do this first so we can exclude it from element
  const property = detectProperty(lower);

  // Detect expected value
  const expected = detectExpectedValue(sentence, recipe);

  // For color recipe, extract element more precisely by removing property and value
  let elements: ElementRef[];
  if (recipe === 'color' && property) {
    elements = extractColorElement(sentence, property, expected);
  } else {
    elements = extractElements(sentence, recipe);
  }

  // Detect extras
  const extras = detectExtras(lower);

  return {
    recipe,
    elements,
    property,
    expected,
    operator,
    extras,
  };
}

function extractColorElement(sentence: string, property: string, expected: string | undefined): ElementRef[] {
  // For color recipes, the pattern is usually:
  // "[element] [property] is [value]"
  // e.g., "Button background is #ff0000"
  const lower = sentence.toLowerCase();

  // Find where the property keyword starts
  const propKeywords = PROPERTY_KEYWORDS[property] || [];
  let propStart = -1;
  for (const kw of propKeywords) {
    const idx = lower.indexOf(kw);
    if (idx !== -1) {
      propStart = idx;
      break;
    }
  }

  if (propStart > 0) {
    // Element is everything before the property keyword
    const elementText = sentence.slice(0, propStart).trim();
    const el = extractNounPhrase(elementText);
    if (el) return [el];
  }

  // Fallback: extract from full sentence but remove property and value
  let cleaned = sentence;
  if (expected) {
    cleaned = cleaned.replace(expected, '');
  }
  for (const kw of propKeywords) {
    cleaned = cleaned.replace(new RegExp(kw, 'gi'), '');
  }
  cleaned = cleaned.replace(/\s+is\s*$/i, '').trim();

  const el = extractNounPhrase(cleaned);
  if (el) return [el];

  return extractElements(sentence, 'color');
}

function detectRecipe(lower: string): RecipeType | null {
  let bestMatch: RecipeType | null = null;
  let bestScore = 0;

  for (const [recipe, keywords] of Object.entries(RECIPE_KEYWORDS)) {
    for (const keyword of keywords) {
      if (lower.includes(keyword)) {
        // Longer keyword matches are more specific
        const score = keyword.length;
        if (score > bestScore) {
          bestScore = score;
          bestMatch = recipe as RecipeType;
        }
      }
    }
  }

  return bestMatch;
}

function detectOperator(lower: string): Assertion['operator'] {
  // Check longer/more specific phrases first to avoid partial matches
  const orderedOps: Array<[string, string[]]> = [
    ['is not', ['is not', "isn't", 'should not be', "shouldn't be"]],
    ['contains', ['contains', 'includes', 'has']],
    ['greater than', ['greater than', 'more than', 'exceeds']],
    ['less than', ['less than', 'fewer than']],
    ['equals', ['equals', 'equal to']],
    ['is', ['should be']],
  ];

  for (const [op, keywords] of orderedOps) {
    for (const keyword of keywords) {
      if (lower.includes(keyword)) {
        return op as Assertion['operator'];
      }
    }
  }
  return 'is';
}

function extractElements(sentence: string, recipe: RecipeType): ElementRef[] {
  const elements: ElementRef[] = [];

  // Match quoted selectors: ".class" or "#id" or "[data-x]"
  const selectorPattern = /["'](#?[\w.-]+|\[[\w-]+(?:[^\]]+)?\])/g;
  let match;
  while ((match = selectorPattern.exec(sentence)) !== null) {
    elements.push({
      selector: match[1],
      description: match[1],
      modifiers: [],
    });
  }

  if (elements.length > 0) return elements;

  // For recipes that need two elements (overlap, stacking), split on the verb
  if (recipe === 'overlap' || recipe === 'stacking') {
    const twoElementParts = splitOnVerb(sentence, recipe);
    if (twoElementParts) {
      for (const part of twoElementParts) {
        const el = extractNounPhrase(part);
        if (el) elements.push(el);
      }
      if (elements.length >= 2) return elements;
    }
  }

  // For single-element recipes, extract the subject
  const nounEl = extractNounPhrase(sentence);
  if (nounEl) elements.push(nounEl);

  return elements;
}

function splitOnVerb(sentence: string, recipe: RecipeType): string[] | null {
  const verbs = recipe === 'overlap'
    ? ['overlaps', 'overlapping', 'overlapped', 'intersects', 'intersecting', 'touches', 'touching', 'covers', 'covering']
    : ['stacks', 'stacking', 'stacked', 'above', 'below', 'over', 'under', 'behind'];

  const lower = sentence.toLowerCase();
  for (const verb of verbs) {
    const idx = lower.indexOf(verb);
    if (idx !== -1) {
      const before = sentence.slice(0, idx).trim();
      const after = sentence.slice(idx + verb.length).trim();
      if (before && after) return [before, after];
    }
  }
  return null;
}

function extractNounPhrase(text: string): ElementRef | null {
  // Match "the X" / "a X" / "an X" patterns
  const theMatch = text.match(/^(?:the|a|an)\s+(.+)$/i);
  let candidate = theMatch ? theMatch[1].trim() : text.trim();

  // Remove trailing verbs, prepositions, conjunctions, etc.
  // This handles cases like "Button background is #ff0000" -> "Button background"
  const stopPatterns = [
    /\s+(is|are|was|were|be|been|being)$/i,
    /\s+(with|and|or|but)$/i,
    /\s+(in|on|at|to|for|of|from|by|about|into|through|during|before|after|above|below|between|out|off|over|under|again|further|then|once)$/i,
    /\s+(that|this|these|those|it|its)$/i,
    /\s+(not|very|just|than|when|where|what|which|who|whom|how|why|all|each|every|both|few|more|most|other|some|such|only|own|same|there|here|also|while|if|else)$/i,
    /\s+(visible|hidden|shown|displayed|in\s+view|in\s+viewport)$/i,
    /\s+(truncated|clipped|clamped|ellipsis)$/i,
    /\s+(red|blue|green|yellow|black|white|gray|grey|purple|orange|pink|transparent)$/i,
  ];

  for (const pattern of stopPatterns) {
    candidate = candidate.replace(pattern, '').trim();
  }

  if (!candidate || candidate.length <= 1) return null;
  if (isStopWord(candidate)) return null;

  return {
    description: candidate,
    modifiers: extractModifiers(text, candidate),
  };
}

function extractModifiers(sentence: string, element: string): string[] {
  const modifiers: string[] = [];
  const modPatterns = [
    /\b(red|blue|green|yellow|black|white|gray|grey|purple|orange|pink)\b/i,
    /\b(large|small|medium|tiny|huge)\b/i,
    /\b(first|last|primary|secondary)\b/i,
    /\b(hovered|focused|active|disabled|selected)\b/i,
  ];

  for (const pattern of modPatterns) {
    const m = sentence.match(pattern);
    if (m) modifiers.push(m[1].toLowerCase());
  }

  return modifiers;
}

function detectProperty(lower: string): string | undefined {
  for (const [prop, keywords] of Object.entries(PROPERTY_KEYWORDS)) {
    for (const keyword of keywords) {
      if (lower.includes(keyword)) {
        return prop;
      }
    }
  }
  return undefined;
}

function detectExpectedValue(sentence: string, recipe: string): string | undefined {
  if (recipe === 'color') {
    // Match hex colors
    const hexMatch = sentence.match(/#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/);
    if (hexMatch) return hexMatch[0];

    // Match rgb/rgba
    const rgbMatch = sentence.match(/rgba?\([^)]+\)/i);
    if (rgbMatch) return rgbMatch[0];

    // Match hsl
    const hslMatch = sentence.match(/hsla?\([^)]+\)/i);
    if (hslMatch) return hslMatch[0];

    // Match named colors
    const namedColors = ['red', 'blue', 'green', 'yellow', 'black', 'white', 'gray', 'grey', 'purple', 'orange', 'pink', 'transparent'];
    for (const color of namedColors) {
      if (sentence.toLowerCase().includes(color)) {
        return color;
      }
    }
  }

  if (recipe === 'viewport') {
    if (sentence.toLowerCase().includes('fully')) return 'fully';
    if (sentence.toLowerCase().includes('partially')) return 'partially';
    if (sentence.toLowerCase().includes('not visible') || sentence.toLowerCase().includes('off-screen')) return 'none';
  }

  return undefined;
}

function detectExtras(lower: string): Record<string, unknown> {
  const extras: Record<string, unknown> = {};

  if (lower.includes('percent') || lower.includes('%')) {
    extras.percent = true;
  }

  if (lower.includes('not') || lower.includes("n't") || lower.includes('no ')) {
    extras.negate = true;
  }

  if (lower.includes('exactly') || lower.includes('precisely')) {
    extras.exact = true;
  }

  if (lower.includes('at least')) {
    extras.atLeast = true;
  }

  return extras;
}

function generateTestName(input: string): string {
  // Create a readable test name from the input
  const cleaned = input
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 8)
    .join(' ');
  return cleaned || 'unnamed test';
}

function isStopWord(word: string): boolean {
  const stopWords = new Set([
    'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
    'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
    'should', 'may', 'might', 'shall', 'can', 'need', 'dare', 'ought',
    'used', 'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from',
    'as', 'into', 'through', 'during', 'before', 'after', 'above', 'below',
    'between', 'out', 'off', 'over', 'under', 'again', 'further', 'then',
    'once', 'that', 'this', 'these', 'those', 'it', 'its', 'and', 'but',
    'or', 'nor', 'not', 'so', 'very', 'just', 'than', 'when', 'where',
    'what', 'which', 'who', 'whom', 'how', 'why', 'all', 'each', 'every',
    'both', 'few', 'more', 'most', 'other', 'some', 'such', 'only', 'own',
    'same', 'there', 'here', 'also', 'while', 'about', 'up', 'if', 'else',
  ]);
  return stopWords.has(word.toLowerCase());
}

function isKeyword(word: string): boolean {
  const allKeywords = [
    ...Object.values(RECIPE_KEYWORDS).flat(),
    ...Object.values(PROPERTY_KEYWORDS).flat(),
    ...Object.values(OPERATOR_KEYWORDS).flat(),
  ];
  return allKeywords.includes(word.toLowerCase());
}
