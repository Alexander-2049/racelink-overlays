// node --experimental-strip-types --test (npm test at the repository root)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyDemoScenario, demoScenarioIds, demoScenarioOf } from './demoScenarios.ts';
import { makeDriver } from './testDrivers.ts';

const field = () => [
  ...Array.from({ length: 6 }, (_, at) =>
    makeDriver({ carIdx: at, position: at + 1, classPosition: at + 1, classId: 1, isFocused: at === 3, lastLapSeconds: 100 }),
  ),
  ...Array.from({ length: 4 }, (_, at) =>
    makeDriver({ carIdx: 10 + at, position: 7 + at, classPosition: at + 1, classId: 2, className: 'GT4' }),
  ),
];

test('an unknown setting is the quiet race, which changes nothing', () => {
  assert.equal(demoScenarioOf('nope'), 'race');
  assert.deepEqual(applyDemoScenario(field(), 'race', 0), field());
});

test('every scenario keeps the focused car but the empty one', () => {
  for (const id of demoScenarioIds) {
    const drivers = applyDemoScenario(field(), id, 5000);
    assert.equal(drivers.some((driver) => driver.isFocused), id !== 'empty', id);
  }
});

test('battle: the focused car and the one ahead swap places every three seconds', () => {
  const place = (now: number) => applyDemoScenario(field(), 'battle', now).find((driver) => driver.isFocused)?.classPosition;
  assert.equal(place(1000), 4);
  assert.equal(place(4000), 3);
  assert.equal(place(7000), 4);
  const lap = applyDemoScenario(field(), 'battle', 1000).find((driver) => driver.isFocused);
  assert.ok((lap?.lastLapSeconds ?? 999) < 100);
  assert.equal(lap?.hasClassBestLap, true);
});

test('one class: every car in the focused car\'s class, places overall', () => {
  const drivers = applyDemoScenario(field(), 'oneClass', 0);
  assert.equal(new Set(drivers.map((driver) => driver.classId)).size, 1);
  assert.deepEqual(drivers.map((driver) => driver.classPosition), drivers.map((driver) => driver.position));
});

test('few cars, pit lane, no ratings', () => {
  assert.ok(applyDemoScenario(field(), 'few', 0).length <= 5);
  assert.ok(applyDemoScenario(field(), 'pit', 0).some((driver) => driver.onPitRoad));
  assert.ok(applyDemoScenario(field(), 'noRatings', 0).every((driver) => driver.ext.iracing === null));
});
