export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface RecipeResult<T = unknown> {
  pass: boolean;
  data: T;
}

export interface ElementLike {
  getBoundingClientRect(): Rect;
  getComputedStyle?(prop: string): string;
}

export interface OverlapData {
  intersection: Rect | null;
  percent?: number;
}

export interface ColorData {
  actual: string;
  expected: string;
}

export interface TruncationData {
  truncated: boolean;
  reason?: string;
  actual?: { textOverflow: string; overflow: string };
}

export interface StackingData {
  above: ElementLike | null;
  below: ElementLike | null;
  reason?: string;
}

export interface ViewportData {
  visible: 'fully' | 'partially' | 'none';
  ratio: number;
}
