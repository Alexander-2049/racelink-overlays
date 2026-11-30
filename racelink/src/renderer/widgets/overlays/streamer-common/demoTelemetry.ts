// Demo data for the streamer overlays (b16a1, Anastasia, Warhammer).
//
// The SDK's demo has two classes; a stream overlay is made for a multiclass
// field, so in demo mode the drivers are spread over four classes (GTP, LMP2,
// GT3, GT4) with the focused car in the middle of GT3, places, class places,
// gaps and lap times to match. Outside demo mode the telemetry is untouched.
//
// `demoTelemetryView` wraps `overlay.telemetry` without reading its topics, so
// it never subscribes to more than the overlay reads. A test page may set
// `globalThis.__racelinkDemoPatch = (topic, value) => value` to try other data
// (laps down, long names, missing fields); it only applies in demo mode.
// Pure: no React, no DOM.
import type { TelemetryTopics } from '@racelink/overlay';
import type { DriverTelemetry } from '../../../../shared/overlay-api/fields/drivers';
import { applyDemoScenario, demoScenarioOf } from './demoScenarios.ts';

/** Fields newer than the type this repository keeps (Overlay API 2.21). */
type LiveFields = Readonly<{
  live?: Readonly<Record<string, unknown>> | null;
  positionChange?: Readonly<Record<string, unknown>> | null;
}>;

type DemoClass = Readonly<{
  id: number;
  name: string;
  color: string;
  /** Seconds added to the demo lap times. */
  lapOffset: number;
  /** Cars in the class; the last class takes the rest. */
  size: number;
  cars: readonly string[];
}>;

export const demoClasses: readonly DemoClass[] = [
  { id: 4001, name: 'GTP', color: '#ef4b6c', lapOffset: -13.4, size: 7, cars: ['Porsche 963 GTP', 'Cadillac V-Series.R GTP', 'BMW M Hybrid V8', 'Acura ARX-06 GTP'] },
  { id: 4002, name: 'LMP2', color: '#38bdf8', lapOffset: -7.9, size: 7, cars: ['Dallara P217'] },
  { id: 4003, name: 'GT3', color: '#f5a524', lapOffset: 0, size: 10, cars: ['Ferrari 296 GT3', 'McLaren 720S GT3 EVO', 'Mercedes-AMG GT3 2020', 'Porsche 911 GT3 R (992)', 'BMW M4 GT3', 'Lamborghini Huracán GT3 EVO'] },
  { id: 4004, name: 'GT4', color: '#3ddc97', lapOffset: 9.2, size: 99, cars: ['Porsche 718 Cayman GT4', 'BMW M4 G82 GT4', 'Aston Martin Vantage GT4', 'McLaren 570S GT4', 'Toyota GR86'] },
];

/** A car a lap ahead of the focused car (1), on its lap (0) or a lap behind (-1): about a third each. */
const relativeLapsOf = (carIdx: number, lapsDown: number): number => {
  if (lapsDown > 0) return -1;
  const roll = noise(carIdx, 4);
  return roll < 0.3 ? 1 : roll > 0.7 ? -1 : 0;
};

/** Where the focused car goes: 4th of GT3. */
const focusedAt = demoClasses[0]!.size + demoClasses[1]!.size + 3;

/** A steady pseudo-random number 0..1 for a car, so the demo does not flicker. */
const noise = (carIdx: number, salt: number): number => {
  const x = Math.sin(carIdx * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const classOf = (index: number): Readonly<{ cls: DemoClass; start: number }> => {
  let start = 0;
  for (const cls of demoClasses) {
    if (index < start + cls.size || cls === demoClasses[demoClasses.length - 1]) return { cls, start };
    start += cls.size;
  }
  return { cls: demoClasses[0]!, start: 0 };
};

/** The SDK's demo drivers spread over four classes. */
export const spreadDemoClasses = (drivers: readonly DriverTelemetry[]): DriverTelemetry[] => {
  const racing = drivers.filter((driver) => !driver.isPaceCar && driver.position !== null);
  if (racing.length < 8) return [...drivers];
  const ordered = [...racing].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
  const focusedIndex = ordered.findIndex((driver) => driver.isFocused || driver.isPlayer);
  if (focusedIndex >= 0) {
    const [focused] = ordered.splice(focusedIndex, 1);
    ordered.splice(Math.min(focusedAt, ordered.length), 0, focused!);
  }
  const baseLap = ordered.find((driver) => driver.isFocused || driver.isPlayer)?.lastLapSeconds ?? ordered[0]!.lastLapSeconds ?? 104;
  let overallGap = 0;
  let classGap = 0;
  const out = ordered.map((source, index): DriverTelemetry => {
    const driver = source as DriverTelemetry & LiveFields;
    const { cls, start } = classOf(index);
    const classPosition = index - start + 1;
    const position = index + 1;
    const step = 0.35 + noise(driver.carIdx, 1) * 2.4;
    if (classPosition === 1) classGap = 0;
    else classGap += step;
    overallGap = index === 0 ? 0 : overallGap + step;
    // The tail of the slowest class is a lap down.
    const lapsDown = cls === demoClasses[3] && classPosition >= 5 ? 1 : 0;
    // Lap times follow the class and the place in it, not the SDK's car order.
    const lastLap =
      driver.lastLapSeconds === null ? null : baseLap + cls.lapOffset + (classPosition - 1) * 0.16 + noise(driver.carIdx, 2) * 0.7;
    const shift = (seconds: number | null): number | null =>
      seconds === null || lastLap === null || driver.lastLapSeconds === null
        ? seconds
        : Math.round((seconds - driver.lastLapSeconds + lastLap) * 1000) / 1000;
    const carName = cls.name === 'GT3' && driver.className === 'GT3' ? driver.carName : cls.cars[driver.carIdx % cls.cars.length]!;
    const classGain = Math.round((noise(driver.carIdx, 3) - 0.5) * 6);
    return {
      ...driver,
      position,
      classPosition,
      startClassPosition: Math.max(1, classPosition + classGain),
      classId: cls.id,
      className: cls.name,
      classColor: cls.color,
      carName,
      lapsCompleted: driver.lapsCompleted - lapsDown,
      lap: driver.lap - lapsDown,
      lastLapSeconds: shift(driver.lastLapSeconds),
      bestLapSeconds: shift(driver.bestLapSeconds),
      lapHistorySeconds: driver.lapHistorySeconds.map((seconds) => shift(seconds) ?? seconds),
      live: driver.live == null ? driver.live : { ...driver.live, position, classPosition },
      positionChange:
        driver.positionChange == null
          ? driver.positionChange
          : { ...driver.positionChange, class: classGain, liveClass: classGain },
      gaps: {
        ...driver.gaps,
        toLeaderSeconds: index === 0 ? 0 : Math.round(overallGap * 1000) / 1000,
        toLeaderLaps: 0,
        toClassLeaderSeconds: classPosition === 1 ? 0 : Math.round(classGap * 1000) / 1000,
        toClassLeaderLaps: lapsDown,
        toAheadSeconds: classPosition === 1 ? null : Math.round(step * 1000) / 1000,
        toAheadLaps: classPosition === 1 ? null : lapsDown > 0 && classPosition === 5 ? 1 : 0,
        // Laps to the focused car, for the relatives' colours: a mix of cars a lap
        // ahead, on the same lap and a lap behind, whichever are near it on track.
        relativeLaps: relativeLapsOf(driver.carIdx, lapsDown),
      },
    } as DriverTelemetry;
  });
  // The fastest best lap of each class is its class best.
  for (const cls of demoClasses) {
    const best = out
      .filter((driver) => driver.classId === cls.id && driver.bestLapSeconds !== null)
      .sort((a, b) => (a.bestLapSeconds ?? 0) - (b.bestLapSeconds ?? 0))[0];
    if (best) {
      const at = out.indexOf(best);
      out[at] = { ...best, hasClassBestLap: true };
    }
  }
  return [...out, ...drivers.filter((driver) => !racing.includes(driver))];
};

type Patch = (topic: string, value: unknown) => unknown;

const patchOf = (): Patch | null => {
  const patch = (globalThis as { __racelinkDemoPatch?: unknown }).__racelinkDemoPatch;
  return typeof patch === 'function' ? (patch as Patch) : null;
};

const caches = new Map<string, WeakMap<object, unknown>>();

/**
 * The overlay's telemetry, with the demo drivers in four classes while
 * `status` is `demo`, in the situation `scenarioValue` names (the overlay's
 * `demoData` setting, demoScenarios.ts). Reads a topic only when the overlay reads it.
 */
export const demoTelemetryView = (
  telemetry: TelemetryTopics,
  status: string,
  scenarioValue?: unknown,
): TelemetryTopics => {
  if (status !== 'demo') return telemetry;
  const patch = patchOf();
  const scenario = demoScenarioOf(scenarioValue);
  let cache = caches.get(scenario);
  if (cache === undefined) {
    cache = new WeakMap();
    caches.set(scenario, cache);
  }
  const memo = cache;
  return new Proxy(telemetry, {
    get(target, key, receiver) {
      const value = Reflect.get(target, key, receiver) as unknown;
      if (typeof key !== 'string' || value === null || typeof value !== 'object') return value;
      if (key !== 'drivers' && patch === null) return value;
      if (memo.has(value)) return memo.get(value);
      let next: unknown =
        key === 'drivers' ? applyDemoScenario(spreadDemoClasses(value as DriverTelemetry[]), scenario, Date.now()) : value;
      if (patch !== null) next = patch(key, next) ?? next;
      memo.set(value, next);
      return next;
    },
  });
};
