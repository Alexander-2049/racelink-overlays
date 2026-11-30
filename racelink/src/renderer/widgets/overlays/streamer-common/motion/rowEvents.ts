// Moments of a row worth a short, quiet highlight in the streamer tables:
//  - `gain` / `loss`: the car moved up or down in its class;
//  - `best` / `classBest`: it just finished a lap that is its best, or its class's best.
// The tracker compares each update with the last one per row key; the first
// sight of a row is never an event (a table opening, a car joining). Each event
// has an id, so a view can remount the highlighted part to replay the animation,
// and it lasts `holdMs`. Pure: no React, no DOM.

export type PlaceEvent = 'gain' | 'loss';
export type LapEvent = 'best' | 'classBest';

export type RowSample = Readonly<{
  key: string;
  /** Place in the class (or overall); null when unknown. */
  place: number | null;
  /** The last lap's time; a new value means a new lap. */
  lastLapSeconds: number | null;
  /** The new lap is the driver's best / the class's best. */
  isPersonalBest: boolean;
  isClassBest: boolean;
}>;

export type RowEvents = Readonly<{
  place: Readonly<{ kind: PlaceEvent; id: number }> | null;
  lap: Readonly<{ kind: LapEvent; id: number }> | null;
}>;

const none: RowEvents = { place: null, lap: null };

type Memory = {
  place: number | null;
  lastLapSeconds: number | null;
  placeEvent: { kind: PlaceEvent; id: number; at: number } | null;
  lapEvent: { kind: LapEvent; id: number; at: number } | null;
  seenAt: number;
};

export class RowEventTracker {
  private readonly rows = new Map<string, Memory>();
  private nextId = 1;

  private readonly holdMs: number;

  constructor(holdMs = 1600) {
    this.holdMs = holdMs;
  }

  /** Feeds the rows drawn now; returns the live events by row key. */
  update(samples: readonly RowSample[], now: number): ReadonlyMap<string, RowEvents> {
    const out = new Map<string, RowEvents>();
    for (const sample of samples) {
      const memory = this.rows.get(sample.key);
      if (memory === undefined) {
        this.rows.set(sample.key, {
          place: sample.place,
          lastLapSeconds: sample.lastLapSeconds,
          placeEvent: null,
          lapEvent: null,
          seenAt: now,
        });
        out.set(sample.key, none);
        continue;
      }
      if (sample.place !== null && memory.place !== null && sample.place !== memory.place) {
        memory.placeEvent = { kind: sample.place < memory.place ? 'gain' : 'loss', id: this.nextId++, at: now };
      }
      if (sample.place !== null) memory.place = sample.place;
      if (
        sample.lastLapSeconds !== null &&
        sample.lastLapSeconds !== memory.lastLapSeconds &&
        memory.lastLapSeconds !== null &&
        (sample.isClassBest || sample.isPersonalBest)
      ) {
        memory.lapEvent = { kind: sample.isClassBest ? 'classBest' : 'best', id: this.nextId++, at: now };
      }
      if (sample.lastLapSeconds !== null) memory.lastLapSeconds = sample.lastLapSeconds;
      memory.seenAt = now;
      if (memory.placeEvent !== null && now - memory.placeEvent.at > this.holdMs) memory.placeEvent = null;
      if (memory.lapEvent !== null && now - memory.lapEvent.at > this.holdMs) memory.lapEvent = null;
      out.set(
        sample.key,
        memory.placeEvent === null && memory.lapEvent === null
          ? none
          : {
              place: memory.placeEvent && { kind: memory.placeEvent.kind, id: memory.placeEvent.id },
              lap: memory.lapEvent && { kind: memory.lapEvent.kind, id: memory.lapEvent.id },
            },
      );
    }
    // Forget rows gone for a while, so a car that comes back starts fresh.
    for (const [key, memory] of this.rows) if (now - memory.seenAt > 10_000) this.rows.delete(key);
    return out;
  }
}

export const noRowEvents = none;
