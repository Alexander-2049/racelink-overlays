// Fitting a board of rows to its window, as the built-in standings and
// relatives do: the window height decides how many rows show, a window
// narrower than the columns scales the board down. One step of the search;
// the hook measures and calls it again until it settles. Pure.

/** A board is never drawn smaller than this; below it the text cannot be read. */
export const smallestScale = 0.4;

export type FitMeasure = Readonly<{
  scale: number;
  capacity: number;
  maxScale: number;
  viewportWidth: number;
  viewportHeight: number;
  /** Width the board needs (layout pixels, before scaling). */
  neededWidth: number;
  /** Rows drawn now, and the height of one with the gap after it; null before there are rows. */
  rowCount: number;
  rowPitch: number | null;
  /** Window height (layout pixels) left after the board and the padding; negative when it overflows. */
  freeHeight: number;
  /** Height of the board with the padding, for the last-resort shrink. */
  tallHeight: number;
  /**
   * The fewest rows already seen to overflow this window, or null. Dropping a
   * row can free more than its own height (a class header goes with the last
   * row of a class), so without it the board would swing between too many
   * rows and too few.
   */
  overflowRows?: number | null;
}>;

export type FitResult = Readonly<{ scale: number; capacity: number; overflowRows: number | null }>;

const floor2 = (value: number): number => Math.floor(value * 100) / 100;

export const fitStep = (m: FitMeasure): FitResult => {
  let scale = m.scale;
  const available = m.viewportWidth / m.scale;
  if (m.neededWidth > available + 0.5)
    scale = Math.max(smallestScale, Math.min(m.maxScale, floor2(m.viewportWidth / m.neededWidth)));

  let capacity = m.capacity;
  let overflowRows = m.overflowRows ?? null;
  if (m.rowPitch !== null && m.rowPitch > 0) {
    if (m.freeHeight < -0.5 && m.rowCount > 0)
      overflowRows = overflowRows === null ? m.rowCount : Math.min(overflowRows, m.rowCount);
    if (m.freeHeight < -0.5)
      capacity = Math.max(1, m.rowCount + Math.floor(m.freeHeight / m.rowPitch));
    if (m.freeHeight < -0.5 && m.capacity <= 1) {
      // The fewest rows still do not fit: scale down to the window height.
      scale = Math.min(scale, Math.max(smallestScale, floor2(m.viewportHeight / m.tallHeight)));
    } else if (m.rowCount >= m.capacity) {
      // More rows only when every allowed row is drawn: a short field leaves space free.
      capacity = m.rowCount + Math.floor(m.freeHeight / m.rowPitch);
      // Never back to a row count that has overflowed.
      if (overflowRows !== null) capacity = Math.min(capacity, overflowRows - 1);
    }
  }
  return { scale, capacity: Math.max(1, capacity), overflowRows };
};

/** What a board holds when it may draw `n` rows: its rows, class groups and breaks. */
export type BoardShape = Readonly<{ rows: number; groups: number; cuts: number }>;

export type BoardMeasure = Readonly<{
  /** Height of the board without its groups (header strip, footer, padding). */
  base: number;
  /** Height a group adds besides its rows: the first group's, and any other's. */
  firstGroupExtra: number;
  otherGroupExtra: number;
  /** One row with the gap after it. */
  rowPitch: number;
  /** What a break below a row adds. */
  cutExtra: number;
}>;

/** The height of a board of this shape. */
export const boardHeight = (shape: BoardShape, m: BoardMeasure): number =>
  m.base +
  (shape.groups > 0 ? m.firstGroupExtra + (shape.groups - 1) * m.otherGroupExtra : 0) +
  shape.rows * m.rowPitch +
  shape.cuts * m.cutExtra;

/**
 * The most rows that fit `available`: the largest n whose shape fits. The
 * shapes grow with n (a board of more rows keeps every row of a smaller one),
 * so a taller window never shows fewer rows, and the answer depends only on the
 * window and the data, not on what was drawn before.
 */
export const planCapacity = (
  available: number,
  measure: BoardMeasure,
  shapeOf: (n: number) => BoardShape,
  most: number,
): number => {
  const fits = (n: number): boolean => boardHeight(shapeOf(n), measure) <= available + 0.05;
  if (most <= 1 || !fits(1)) return 1;
  if (fits(most)) return most;
  let low = 1;
  let high = most;
  while (high - low > 1) {
    const mid = Math.floor((low + high) / 2);
    if (fits(mid)) low = mid;
    else high = mid;
  }
  return low;
};
