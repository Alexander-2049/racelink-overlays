// Fits a board of driver rows to the overlay window, as the built-in standings
// and relatives do: the window height decides how many rows show, a window
// narrower than the columns scales the board down instead of cutting columns
// off, and a wider one gives its spare width to the flexible (name) column.
// The search itself is `fitStep` (tested); this hook measures the DOM.
//
// Mark the rows with `data-fit-row` and the block that keeps its natural
// height (everything but the free space: header, rows, footer) with
// `data-fit-board`. `layoutKey` changes when the settings change what a row
// shows; the scale is found again from `maxScale` then.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { boardHeight, fitStep, planCapacity, smallestScale, type BoardMeasure, type BoardShape } from './fitBoard.ts';

export const fitBoardAttribute = 'data-fit-board';
export const fitRowAttribute = 'data-fit-row';
/** A class group (its header and rows) and a row with a break below it, for the planned fit. */
export const fitGroupAttribute = 'data-fit-group';
export const fitCutAttribute = 'data-fit-cut';

/** Adjustments per window size, layout and second: rows that change the layout converge by then. */
const maxSteps = 8;
const stepWindowMs = 1000;

export type ViewportSize = Readonly<{ width: number; height: number }>;

export function useViewportSize(): ViewportSize {
  const [viewport, setViewport] = useState<ViewportSize>(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }));
  useEffect(() => {
    const update = (): void => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('resize', update);
    };
  }, []);
  return viewport;
}

export type FitBoard = Readonly<{
  /** How many rows fit the window height. */
  capacity: number;
  ref: (element: HTMLElement | null) => void;
  style: CSSProperties;
}>;

const verticalPadding = (element: HTMLElement): number => {
  const style = getComputedStyle(element);
  return (Number.parseFloat(style.paddingTop) || 0) + (Number.parseFloat(style.paddingBottom) || 0);
};

/**
 * Width the rows need, in board pixels: the right edge of each row's last cell
 * plus the row's right padding. `min-width: min-content` alone is not enough:
 * Chromium keeps the board's old minimum when columns grow through CSS
 * variables (a column animating in once the data arrives), so the rows would
 * overflow into the padding and be cut at the window edge.
 */
const rowsWidth = (element: HTMLElement, rows: NodeListOf<HTMLElement>, scale: number): number => {
  const left = element.getBoundingClientRect().left;
  let needed = 0;
  for (const row of rows) {
    const last = row.lastElementChild;
    if (last === null) continue;
    const padding = Number.parseFloat(getComputedStyle(row).paddingRight) || 0;
    needed = Math.max(needed, (last.getBoundingClientRect().right - left) / scale + padding);
  }
  return needed;
};

/** What a caller tells the fit about its table: the shape for at most `n` rows. */
export type FitPlan = Readonly<{
  shapeOf: (n: number) => BoardShape;
  /** The most rows the table can have (every car the settings allow). */
  most: number;
}>;

const marginBlock = (element: Element): number => {
  const style = getComputedStyle(element);
  return (Number.parseFloat(style.marginTop) || 0) + (Number.parseFloat(style.marginBottom) || 0);
};

/** Sizes of the drawn board, for planCapacity; null before there are rows. */
const measureBoard = (
  board: HTMLElement,
  remembered: { otherGroupExtra: number | null; cutExtra: number | null },
  scale: number,
): BoardMeasure | null => {
  // Fractional heights in board pixels: offsetHeight rounds, and the error would add up over the rows.
  const heightOf = (element: Element): number => element.getBoundingClientRect().height / scale;
  const rows = [...board.querySelectorAll<HTMLElement>(`[${fitRowAttribute}]`)];
  const first = rows[0];
  if (first === undefined || heightOf(first) <= 0) return null;
  const innerGap = first.parentElement ? Number.parseFloat(getComputedStyle(first.parentElement).rowGap) || 0 : 0;
  const rowPitch = heightOf(first) + innerGap;
  const cutRow = board.querySelector<HTMLElement>(`[${fitCutAttribute}]`);
  if (cutRow !== null) remembered.cutExtra = marginBlock(cutRow);
  const cutExtra = remembered.cutExtra ?? rowPitch * 0.3;
  const isCut = (row: HTMLElement): boolean => row.hasAttribute(fitCutAttribute);
  const groups = [...board.querySelectorAll<HTMLElement>(`[${fitGroupAttribute}]`)];
  let used = 0;
  const extras = groups.map((group, index) => {
    const inGroup = rows.filter((row) => group.contains(row));
    // A later group spans from the bottom of the one before: gaps and margins
    // that collapse out of it (a class header's top margin) count as its own.
    const previous = groups[index - 1];
    const span =
      previous === undefined
        ? heightOf(group)
        : (group.getBoundingClientRect().bottom - previous.getBoundingClientRect().bottom) / scale;
    const own = inGroup.length * rowPitch + inGroup.filter(isCut).length * cutExtra;
    used += span;
    return span - own;
  });
  const loose = rows.filter((row) => !groups.some((group) => group.contains(row)));
  used += loose.length * rowPitch + loose.filter(isCut).length * cutExtra;
  const firstGroupExtra = extras[0] ?? 0;
  if (extras.length > 1) remembered.otherGroupExtra = Math.max(...extras.slice(1));
  return {
    base: heightOf(board) - used,
    firstGroupExtra,
    // Not drawn yet: a guess a little over a row, made exact once a second group shows.
    otherGroupExtra: remembered.otherGroupExtra ?? Math.max(firstGroupExtra, rowPitch * 1.2),
    rowPitch,
    cutExtra,
  };
};

export function useFitBoard(layoutKey: unknown, initialCapacity = 10, maxScale = 1, plan?: FitPlan): FitBoard {
  const viewport = useViewportSize();
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [scale, setScale] = useState(maxScale);
  const [capacity, setCapacity] = useState(initialCapacity);
  const steps = useRef({ key: undefined as unknown, width: 0, height: 0, count: 0, since: 0, overflowRows: null as number | null });
  const remembered = useRef({ key: undefined as unknown, otherGroupExtra: null as number | null, cutExtra: null as number | null });

  useLayoutEffect(() => {
    if (element === null) return;
    const step = steps.current;
    if (remembered.current.key !== layoutKey) remembered.current = { key: layoutKey, otherGroupExtra: null, cutExtra: null };
    if (step.key !== layoutKey || step.width !== viewport.width || step.height !== viewport.height) {
      steps.current = {
        key: layoutKey,
        width: viewport.width,
        height: viewport.height,
        count: 0,
        since: performance.now(),
        overflowRows: null,
      };
      // A new window or layout may need less scaling: start again from full size.
      if (scale !== maxScale) {
        setScale(maxScale);
        return;
      }
    }
    if (performance.now() - steps.current.since > stepWindowMs) {
      steps.current.count = 0;
      steps.current.since = performance.now();
    }
    if (steps.current.count >= maxSteps) return;

    // Layout sizes (offset*, client*) ignore the transform, so they are in board pixels.
    const board = element.querySelector<HTMLElement>(`[${fitBoardAttribute}]`);
    const rows = element.querySelectorAll<HTMLElement>(`[${fitRowAttribute}]`);
    // Exact: clientHeight rounds the window height divided by the scale.
    const available = viewport.height / scale - verticalPadding(element);
    let nextCapacity = capacity;
    let nextScale = fitStep({
      scale,
      capacity,
      maxScale,
      viewportWidth: viewport.width,
      viewportHeight: viewport.height,
      // Columns may overflow the board without widening it (a column that
      // animates in has no minimum): what overflows is needed width too.
      neededWidth: Math.max(element.offsetWidth, element.scrollWidth, rowsWidth(element, rows, scale)),
      rowCount: rows.length,
      rowPitch: null,
      freeHeight: 0,
      tallHeight: 0,
    }).scale;
    const measure = plan !== undefined && board !== null ? measureBoard(board, remembered.current, scale) : null;
    if (plan !== undefined && measure !== null) {
      nextCapacity = planCapacity(available, measure, plan.shapeOf, Math.max(1, plan.most));
      const tall = boardHeight(plan.shapeOf(nextCapacity), measure) + verticalPadding(element);
      // The fewest rows still do not fit: scale down to the window height.
      if (nextCapacity === 1 && tall > element.clientHeight + 0.5)
        nextScale = Math.min(nextScale, Math.max(smallestScale, Math.floor((viewport.height / tall) * 100) / 100));
    } else if (plan === undefined && board !== null) {
      const first = rows.item(0) as HTMLElement | null;
      if (first !== null && first.offsetHeight > 0) {
        const parent = first.parentElement;
        const gap = parent ? Number.parseFloat(getComputedStyle(parent).rowGap) || 0 : 0;
        const next = fitStep({
          scale: nextScale,
          capacity,
          maxScale,
          viewportWidth: viewport.width,
          viewportHeight: viewport.height,
          neededWidth: 0,
          rowCount: rows.length,
          rowPitch: first.offsetHeight + gap,
          freeHeight: available - board.offsetHeight,
          tallHeight: board.offsetHeight + verticalPadding(element),
          overflowRows: steps.current.overflowRows,
        });
        steps.current.overflowRows = next.overflowRows;
        nextCapacity = next.capacity;
        nextScale = next.scale;
      }
    }
    if (nextScale !== scale || nextCapacity !== capacity) {
      steps.current.count += 1;
      setScale(nextScale);
      setCapacity(nextCapacity);
    }
  });

  const ref = useCallback((node: HTMLElement | null) => {
    setElement(node);
  }, []);
  // Fixed to the window, so a board scaled down never makes the page scroll.
  const style: CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: `${String(viewport.width / scale)}px`,
    height: `${String(viewport.height / scale)}px`,
    minWidth: 'min-content',
    transform: scale === 1 ? undefined : `scale(${String(scale)})`,
    transformOrigin: '0 0',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  };
  return { capacity, ref, style };
}

/** Where the board sits when the window is taller than it. */
export const alignStyle = (align: 'top' | 'bottom' | 'center'): CSSProperties => ({
  justifyContent: align === 'bottom' ? 'flex-end' : align === 'center' ? 'center' : 'flex-start',
});
