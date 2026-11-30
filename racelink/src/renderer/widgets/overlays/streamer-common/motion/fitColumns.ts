// Columns that fit the window: a table narrower than its columns first leaves
// out the least needed ones (in the order a view gives), so the text stays at
// the size the user chose, and only then scales down (useFitBoard). Widths are
// estimates in em of the table's font size, so the choice is made before
// drawing and never swings between two layouts. Pure.

export type FitColumnsInput<C extends string> = Readonly<{
  /** Configured columns, in order. */
  columns: readonly C[];
  /** Width of each column in em (the flexible one at its minimum). */
  widthEm: (column: C) => number;
  /** Columns to leave out first, in order; columns not listed always stay. */
  dropOrder: readonly C[];
  /** Space between columns and the row's side padding, in em. */
  gapEm: number;
  paddingEm: number;
  fontPx: number;
  viewportWidth: number;
  /** The smallest scale the table may be drawn at before columns go. */
  minScale?: number;
}>;

/** Width of a row of these columns in em. */
export const rowWidthEm = <C extends string>(
  columns: readonly C[],
  widthEm: (column: C) => number,
  gapEm: number,
  paddingEm: number,
): number =>
  columns.reduce((sum, column) => sum + widthEm(column), 0) +
  gapEm * Math.max(0, columns.length - 1) +
  paddingEm;

export const fitColumns = <C extends string>(input: FitColumnsInput<C>): C[] => {
  const minScale = input.minScale ?? 0.85;
  if (!(input.viewportWidth > 0) || !(input.fontPx > 0)) return [...input.columns];
  let shown = [...input.columns];
  const fits = (): boolean =>
    rowWidthEm(shown, input.widthEm, input.gapEm, input.paddingEm) * input.fontPx * minScale <= input.viewportWidth;
  for (const column of input.dropOrder) {
    if (fits()) break;
    shown = shown.filter((candidate) => candidate !== column);
  }
  return shown;
};

/** The width of a CSS length in em: `2.4em` → 2.4; anything else → `fallback`. */
export const emOf = (length: string, fallback: number): number => {
  const match = /^(-?\d+(?:\.\d+)?)em$/.exec(length.trim());
  return match ? Number(match[1]) : fallback;
};
