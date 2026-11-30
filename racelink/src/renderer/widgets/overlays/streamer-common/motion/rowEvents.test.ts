// node --experimental-strip-types --test (npm test at the repository root)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RowEventTracker, type RowSample } from './rowEvents.ts';

const row = (patch: Partial<RowSample> & { key: string }): RowSample => ({
  place: 3,
  lastLapSeconds: 100,
  isPersonalBest: false,
  isClassBest: false,
  ...patch,
});

test('the first sight of a row is no event', () => {
  const tracker = new RowEventTracker(1000);
  const events = tracker.update([row({ key: 'a', place: 1, isClassBest: true })], 0);
  assert.deepEqual(events.get('a'), { place: null, lap: null });
});

test('places gained and lost, held for a while, each with a new id', () => {
  const tracker = new RowEventTracker(1000);
  tracker.update([row({ key: 'a', place: 3 })], 0);
  const gained = tracker.update([row({ key: 'a', place: 2 })], 100).get('a');
  assert.equal(gained?.place?.kind, 'gain');
  assert.equal(tracker.update([row({ key: 'a', place: 2 })], 900).get('a')?.place?.id, gained?.place?.id);
  assert.equal(tracker.update([row({ key: 'a', place: 2 })], 1200).get('a')?.place, null);
  const lost = tracker.update([row({ key: 'a', place: 4 })], 1300).get('a');
  assert.equal(lost?.place?.kind, 'loss');
  assert.notEqual(lost?.place?.id, gained?.place?.id);
});

test('an unknown place is no event and keeps the last one', () => {
  const tracker = new RowEventTracker(1000);
  tracker.update([row({ key: 'a', place: 3 })], 0);
  assert.equal(tracker.update([row({ key: 'a', place: null })], 50).get('a')?.place, null);
  assert.equal(tracker.update([row({ key: 'a', place: 3 })], 100).get('a')?.place, null);
});

test('a new best lap, the class best first', () => {
  const tracker = new RowEventTracker(1000);
  tracker.update([row({ key: 'a', lastLapSeconds: 101 }), row({ key: 'b', lastLapSeconds: 101 })], 0);
  const events = tracker.update(
    [
      row({ key: 'a', lastLapSeconds: 100, isPersonalBest: true }),
      row({ key: 'b', lastLapSeconds: 99, isPersonalBest: true, isClassBest: true }),
    ],
    100,
  );
  assert.equal(events.get('a')?.lap?.kind, 'best');
  assert.equal(events.get('b')?.lap?.kind, 'classBest');
  // The same lap again is no new event.
  const again = tracker.update([row({ key: 'a', lastLapSeconds: 100, isPersonalBest: true })], 200);
  assert.equal(again.get('a')?.lap?.id, events.get('a')?.lap?.id);
});

test('a slower lap is no event', () => {
  const tracker = new RowEventTracker(1000);
  tracker.update([row({ key: 'a', lastLapSeconds: 100 })], 0);
  assert.equal(tracker.update([row({ key: 'a', lastLapSeconds: 102 })], 100).get('a')?.lap, null);
});
