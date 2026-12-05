// Time to the focused car where the game has no relative timing. The Overlay
// API gives `gaps.relativeSeconds` for iRacing and LMU only; Assetto Corsa
// reports the distance (`gaps.relativeMeters`) alone. Pure.
import type { DriverTelemetry } from '../../../../shared/overlay-api/fields/drivers';
import type { SessionTelemetry } from '../../../../shared/overlay-api/fields/session';

export type LapSession = Pick<SessionTelemetry, 'trackLengthMeters' | 'navigation'>;
type Gapped = Pick<
  DriverTelemetry,
  'gaps' | 'bestLapSeconds' | 'lastLapSeconds' | 'speedKph' | 'carIdx'
>;

const positive = (value: number | null | undefined): number | null =>
  value !== null && value !== undefined && Number.isFinite(value) && value > 0 ? value : null;

/** Lap length: the game's, else from the player's distance and place on the lap. */
export const lapLengthMeters = (session: LapSession | undefined): number | null => {
  if (session === undefined) return null;
  const known = positive(session.trackLengthMeters);
  if (known !== null) return known;
  const meters = positive(session.navigation.lapDistanceMeters);
  const fraction = positive(session.navigation.lapDistanceFraction);
  // Near the line the ratio is unsteady.
  return meters !== null && fraction !== null && fraction > 0.1 ? meters / fraction : null;
};

/** Slowest believable pace for the estimate, m/s (54 km/h). */
const minimumSpeed = 15;

/**
 * Seconds from the focused car (`reference`) to `driver`; positive means
 * `driver` is ahead, as `gaps.relativeSeconds`. Racelink's timing when the game
 * has it, else the distance at the lap pace of the chasing car (its best or
 * last lap over the lap length), else at its speed. Null without a distance.
 */
export const relativeSecondsOf = (
  driver: Gapped,
  reference: Gapped | undefined,
  session: LapSession | undefined,
): number | null => {
  if (driver.gaps.relativeSeconds !== null) return driver.gaps.relativeSeconds;
  if (reference !== undefined && driver.carIdx === reference.carIdx) return 0;
  const meters = driver.gaps.relativeMeters;
  if (meters === null || !Number.isFinite(meters)) return null;
  const chasing = meters > 0 ? reference ?? driver : driver;
  const length = lapLengthMeters(session);
  const lap = positive(chasing.bestLapSeconds) ?? positive(chasing.lastLapSeconds);
  const pace =
    length !== null && lap !== null
      ? length / lap
      : Math.max(minimumSpeed, (chasing.speedKph ?? 0) / 3.6);
  return meters / Math.max(minimumSpeed, pace);
};
