import type { RecipeResult, TruncationData } from '../types.js';

export function truncation(el: HTMLElement): RecipeResult<TruncationData> {
  const style = getComputedStyle(el);
  const textOverflow = style.textOverflow.trim();
  const overflow = style.overflow.trim();

  if (textOverflow !== 'ellipsis' && textOverflow !== 'clip') {
    return {
      pass: false,
      data: {
        truncated: false,
        reason: 'missing-css-properties',
        actual: { textOverflow, overflow },
      },
    };
  }

  if (overflow !== 'hidden' && style.overflowX.trim() !== 'hidden') {
    return {
      pass: false,
      data: {
        truncated: false,
        reason: 'overflow-not-hidden',
        actual: { textOverflow, overflow },
      },
    };
  }

  const truncated = el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight;

  return {
    pass: true,
    data: { truncated },
  };
}
