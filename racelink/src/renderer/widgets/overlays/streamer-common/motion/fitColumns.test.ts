// node --experimental-strip-types --test (npm test at the repository root)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { emOf, fitColumns, rowWidthEm } from './fitColumns.ts';

const widths: Record<string, number> = { pos: 2, name: 9, gap: 4, hist: 7, pit: 5 };
const fitInput = (viewportWidth: number) => ({
  columns: ['pos', 'name', 'gap', 'pit', 'hist'],
  widthEm: (column: string) => widths[column] ?? 0,
  dropOrder: ['hist', 'pit', 'gap'],
  gapEm: 0.5,
  paddingEm: 1,
  fontPx: 10,
  viewportWidth,
  minScale: 1,
});

test('a row is its columns, the gaps between them and its padding', () => {
  assert.equal(rowWidthEm(['pos', 'name'], (column) => widths[column] ?? 0, 0.5, 1), 12.5);
});

test('columns go in the drop order until the row fits; listed ones only', () => {
  // All: 27 + 2 + 1 = 30 em = 300 px.
  assert.deepEqual(fitColumns(fitInput(300)), ['pos', 'name', 'gap', 'pit', 'hist']);
  assert.deepEqual(fitColumns(fitInput(250)), ['pos', 'name', 'gap', 'pit']);
  assert.deepEqual(fitColumns(fitInput(180)), ['pos', 'name', 'gap']);
  assert.deepEqual(fitColumns(fitInput(50)), ['pos', 'name']);
  assert.deepEqual(fitColumns(fitInput(0)), ['pos', 'name', 'gap', 'pit', 'hist']);
});

test('em lengths', () => {
  assert.equal(emOf('2.4em', 1), 2.4);
  assert.equal(emOf('minmax(9em, 1fr)', 9), 9);
});
