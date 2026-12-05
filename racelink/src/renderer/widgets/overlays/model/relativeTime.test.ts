import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lapLengthMeters, relativeSecondsOf, type LapSession } from './relativeTime.ts';

type Car = Parameters<typeof relativeSecondsOf>[0];

const car = (
  carIdx: number,
  gaps: Partial<Car['gaps']>,
  lap: number | null = 100,
  speedKph: number | null = 180,
): Car =>
  ({
    carIdx,
    bestLapSeconds: lap,
    lastLapSeconds: null,
    speedKph,
    gaps: { relativeSeconds: null, relativeMeters: null, ...gaps },
  }) as Car;

const session = (trackLengthMeters: number | null, meters: number | null, fraction: number | null) =>
  ({
    trackLengthMeters,
    navigation: { lapDistanceMeters: meters, lapDistanceFraction: fraction },
  }) as LapSession;

test('the game timing is used as given', () => {
  assert.equal(relativeSecondsOf(car(2, { relativeSeconds: -1.5 }), car(1, {}), undefined), -1.5);
});

test('without timing the distance runs at the lap pace of the chasing car', () => {
  const lap = session(5000, null, null); // 50 m/s on a 100 s lap
  const reference = car(1, {}, 100);
  assert.equal(relativeSecondsOf(car(2, { relativeMeters: 100 }, 80), reference, lap), 2);
  assert.equal(relativeSecondsOf(car(3, { relativeMeters: -100 }, 125), reference, lap), -2.5);
  assert.equal(relativeSecondsOf(reference, reference, lap), 0);
});

test('without a lap time the speed of the chasing car is used', () => {
  assert.equal(relativeSecondsOf(car(2, { relativeMeters: -90 }, null, 108), car(1, {}), undefined), -3);
  assert.equal(relativeSecondsOf(car(2, {}), car(1, {}), undefined), null);
});

test('the lap length follows from the player position when the game has none', () => {
  assert.equal(lapLengthMeters(session(null, 2000, 0.5)), 4000);
  assert.equal(lapLengthMeters(session(null, 20, 0.01)), null);
  assert.equal(lapLengthMeters(session(4200, 2000, 0.5)), 4200);
});
