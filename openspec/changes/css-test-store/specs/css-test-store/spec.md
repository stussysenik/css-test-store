# CSS Test Store — Spec

## ADDED Requirements

### Requirement: Overlap assertion

SHALL provide an `overlap` recipe that determines whether two elements' bounding rectangles intersect in viewport coordinates.

#### Scenario: Overlapping elements detected

- GIVEN two elements whose bounding rects intersect
- WHEN `overlap(elA, elB)` is called
- THEN it returns `{ pass: true, intersection: { x, y, width, height } }`

#### Scenario: Non-overlapping elements detected

- GIVEN two elements whose bounding rects do not intersect
- WHEN `overlap(elA, elB)` is called
- THEN it returns `{ pass: false, intersection: null }`

#### Scenario: Partial overlap quantified

- GIVEN two elements that partially overlap
- WHEN `overlap(elA, elB)` is called with `{ percent: true }`
- THEN it returns the intersection area as a percentage of the smaller element's area

---

### Requirement: Color assertion

SHALL provide a `color` recipe that reads an element's computed color and compares it to an expected value.

#### Scenario: Color matches expected

- GIVEN an element with computed color `rgb(255, 0, 0)`
- WHEN `color(el, { property: 'color', expected: 'rgb(255, 0, 0)' })` is called
- THEN it returns `{ pass: true, actual: 'rgb(255, 0, 0)' }`

#### Scenario: Color does not match

- GIVEN an element with computed color `rgb(200, 0, 0)`
- WHEN `color(el, { property: 'color', expected: 'rgb(255, 0, 0)' })` is called
- THEN it returns `{ pass: false, actual: 'rgb(200, 0, 0)', expected: 'rgb(255, 0, 0)' }`

#### Scenario: Hex normalization

- GIVEN an expected value in hex (`#ff0000`)
- WHEN `color(el, { property: 'background-color', expected: '#ff0000' })` is called
- THEN the expected value is normalized to `rgb()` format before comparison

---

### Requirement: Truncation assertion

SHALL provide a `truncation` recipe that detects whether text is visually truncated with ellipsis.

#### Scenario: Truncated text detected

- GIVEN an element with `text-overflow: ellipsis`, `overflow: hidden`, and content wider than its box
- WHEN `truncation(el)` is called
- THEN it returns `{ pass: true, truncated: true }`

#### Scenario: Non-truncated text detected

- GIVEN an element whose content fits within its box
- WHEN `truncation(el)` is called
- THEN it returns `{ pass: true, truncated: false }`

#### Scenario: Missing CSS properties detected

- GIVEN an element without `text-overflow: ellipsis` or `overflow: hidden`
- WHEN `truncation(el)` is called
- THEN it returns `{ pass: false, reason: 'missing-css-properties', actual: { textOverflow: '...', overflow: '...' } }`

---

### Requirement: Stacking assertion

SHALL provide a `stacking` recipe that asserts z-order between two elements.

#### Scenario: Correct stacking order

- GIVEN element A with z-index 10 and element B with z-index 5
- WHEN `stacking(elA, elB)` is called (A should be above B)
- THEN it returns `{ pass: true, above: elA, below: elB }`

#### Scenario: Incorrect stacking order

- GIVEN element A with z-index 3 and element B with z-index 8
- WHEN `stacking(elA, elB)` is called (A should be above B)
- THEN it returns `{ pass: false, reason: 'wrong-order', actual: elB }`

---

### Requirement: Viewport visibility assertion

SHALL provide a `viewport` recipe that determines whether an element is within the viewport.

#### Scenario: Fully visible element

- GIVEN an element fully within the viewport bounds
- WHEN `viewport(el)` is called
- THEN it returns `{ pass: true, visible: 'fully', ratio: 1 }`

#### Scenario: Partially visible element

- GIVEN an element partially within the viewport bounds
- WHEN `viewport(el)` is called
- THEN it returns `{ pass: true, visible: 'partially', ratio: <fraction> }`

#### Scenario: Off-screen element

- GIVEN an element entirely outside the viewport
- WHEN `viewport(el)` is called
- THEN it returns `{ pass: false, visible: 'none', ratio: 0 }`

---

### Requirement: Framework-agnostic core

SHALL implement all recipes as pure functions accepting `Element`-like objects (with `getBoundingClientRect` and `getComputedStyle` access), decoupled from any test runner.

#### Scenario: Playwright usage

- GIVEN a Playwright `Locator` for an element
- WHEN a recipe function is called with the Locator's bounding box
- THEN it returns the same structured result as with a raw DOM element

#### Scenario: Vitest+JSDOM usage

- GIVEN a jsdom `HTMLElement`
- WHEN a recipe function is called with the element
- THEN it returns a structured result using jsdom's computed style
