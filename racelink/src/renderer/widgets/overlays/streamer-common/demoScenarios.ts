// Situations the demo of the standings and relatives can show (the "Demo data"
// setting), to try an overlay on more than a quiet race: overtakes and new best
// laps, pit stops and cars laps down, long names, a game without ratings, a
// small field, one class, an empty session. They change the demo drivers only,
// after demoTelemetry.ts has spread them over four classes. Pure: the time is
// an argument.
import type { DriverTelemetry } from '../../../../shared/overlay-api/fields/drivers';

export const demoScenarioIds = ['race', 'battle', 'pit', 'long', 'noRatings', 'few', 'oneClass', 'empty'] as const;
export type DemoScenario = (typeof demoScenarioIds)[number];

/** The setting's value as a scenario; the quiet race for anything else. */
export const demoScenarioOf = (value: unknown): DemoScenario =>
  demoScenarioIds.find((id) => id === value) ?? 'race';

/** Fields newer than the type this repository keeps (Overlay API 2.21). */
type Live = DriverTelemetry & {
  live?: Readonly<Record<string, unknown>> | null;
  positionChange?: Readonly<Record<string, unknown>> | null;
};

/** The same driver at another place (overall and in the class), live places included. */
const placeAt = (driver: DriverTelemetry, position: number | null, classPosition: number | null): DriverTelemetry => {
  const live = (driver as Live).live;
  return {
    ...driver,
    position,
    classPosition,
    ...(live == null ? {} : { live: { ...live, position, classPosition } }),
  } as DriverTelemetry;
};

const longNames = [
  'Maximilian Günther-Vandenbrouck',
  'Александр Константинопольский',
  'Jean-Éric Vergne de la Fontaine',
  "Patrick O'Sullivan-Fitzgerald",
  'Alexandros Papadopoulos-Nikolaidis',
];

/** Two cars swap places every few seconds, and the focused car sets class best laps. */
const battle = (drivers: readonly DriverTelemetry[], nowMs: number): DriverTelemetry[] => {
  const focused = drivers.find((driver) => driver.isFocused);
  if (focused === undefined || focused.classPosition === null) return [...drivers];
  const cycle = Math.floor(nowMs / 3000);
  // Every other period the focused car is ahead of the one that was in front.
  const swapped = cycle % 2 === 1;
  const lap = Math.floor(nowMs / 7000);
  const ahead = drivers.find(
    (driver) => driver.classId === focused.classId && driver.classPosition === (focused.classPosition ?? 0) - 1,
  );
  // A second battle further down the class.
  const tailA = drivers.find((driver) => driver.classId === focused.classId && driver.classPosition === 7);
  const tailB = drivers.find((driver) => driver.classId === focused.classId && driver.classPosition === 8);
  const swapTail = Math.floor(nowMs / 4000) % 2 === 1;
  return drivers.map((driver) => {
    let next = driver;
    if (swapped && ahead !== undefined) {
      if (driver === focused) next = placeAt(driver, ahead.position, ahead.classPosition);
      if (driver === ahead) next = placeAt(driver, focused.position, focused.classPosition);
    }
    if (swapTail && tailA !== undefined && tailB !== undefined) {
      if (driver === tailA) next = placeAt(driver, tailB.position, tailB.classPosition);
      if (driver === tailB) next = placeAt(driver, tailA.position, tailA.classPosition);
    }
    if (driver === focused && driver.lastLapSeconds !== null) {
      // A new lap every seven seconds, each a little faster: a personal and class best.
      const best = Math.round((driver.lastLapSeconds - 1.2 - lap * 0.05) * 1000) / 1000;
      next = { ...next, lastLapSeconds: best, bestLapSeconds: best, hasClassBestLap: true };
    }
    if (ahead !== undefined && driver === ahead) {
      // The battle: the gap to the car ahead closes and opens.
      const gap = Math.abs(Math.sin(nowMs / 2300)) * 0.9 + 0.05;
      next = { ...next, gaps: { ...next.gaps, relativeSeconds: -gap } };
    }
    return next;
  });
};

const pit = (drivers: readonly DriverTelemetry[]): DriverTelemetry[] =>
  drivers.map((driver, at) => {
    if (driver.isFocused) return driver;
    if (at % 5 === 1)
      return {
        ...driver,
        onPitRoad: true,
        trackSurface: at % 10 === 1 ? 'pitStall' : 'pitLane',
        pit: { ...driver.pit, stops: 2, timeInPitSeconds: 38.4, entrySessionTime: 1, lapsSinceExit: 0 },
      } as DriverTelemetry;
    if (at % 5 === 3)
      return {
        ...driver,
        lapsCompleted: driver.lapsCompleted - 2,
        lap: driver.lap - 2,
        pit: { ...driver.pit, stops: 1, lastStopLap: 12, lastStopSeconds: 61.8, lapsSinceExit: 9, lastStintLaps: 11 },
        gaps: { ...driver.gaps, toClassLeaderLaps: 2, toAheadLaps: 1, relativeLaps: -2 },
      } as DriverTelemetry;
    return driver;
  });

const long = (drivers: readonly DriverTelemetry[]): DriverTelemetry[] =>
  drivers.map((driver, at) => {
    if (at % 3 !== 0) return driver;
    const name = longNames[(at / 3) % longNames.length] ?? driver.name;
    const [firstName = name, ...rest] = name.split(' ');
    const iracing = driver.ext.iracing;
    return {
      ...driver,
      name,
      firstName,
      lastName: rest.join(' '),
      carNumber: String(100 + at * 7),
      teamName: 'Very Long Team Name Motorsport Racing',
      ext:
        iracing == null ? driver.ext : { ...driver.ext, iracing: { ...iracing, iRating: at % 2 === 0 ? 11234 : 812, iRatingChange: -123 } },
    } as DriverTelemetry;
  });

const noRatings = (drivers: readonly DriverTelemetry[]): DriverTelemetry[] =>
  drivers.map((driver) => ({ ...driver, ext: { ...driver.ext, iracing: null }, customerId: null }) as DriverTelemetry);

const few = (drivers: readonly DriverTelemetry[]): DriverTelemetry[] => {
  const focused = drivers.find((driver) => driver.isFocused);
  return drivers.filter(
    (driver) =>
      driver === focused ||
      (driver.classId === focused?.classId && (driver.classPosition ?? 99) <= 2) ||
      (driver.classId !== focused?.classId && driver.classPosition === 1 && (driver.position ?? 99) <= 8),
  );
};

const oneClass = (drivers: readonly DriverTelemetry[]): DriverTelemetry[] => {
  const focused = drivers.find((driver) => driver.isFocused) ?? drivers[0];
  if (focused === undefined) return [];
  return drivers.map((driver) =>
    placeAt(
      { ...driver, classId: focused.classId, className: focused.className, classColor: focused.classColor } as DriverTelemetry,
      driver.position,
      driver.position,
    ),
  );
};

/** The demo drivers in a scenario. */
export const applyDemoScenario = (
  drivers: readonly DriverTelemetry[],
  scenario: DemoScenario,
  nowMs: number,
): DriverTelemetry[] => {
  switch (scenario) {
    case 'race':
      return [...drivers];
    case 'battle':
      return battle(drivers, nowMs);
    case 'pit':
      return pit(drivers);
    case 'long':
      return long(drivers);
    case 'noRatings':
      return noRatings(drivers);
    case 'few':
      return few(drivers);
    case 'oneClass':
      return oneClass(drivers);
    case 'empty':
      return [];
  }
};
