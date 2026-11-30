// The parts of the row highlights (rowEvents.css) a table draws. Each event
// has its own key, so a new one remounts the element and plays again.
import type { ReactNode } from 'react';
import type { RowEvents } from './rowEvents.ts';
import './rowEvents.css';

/** Mark a row element that may carry a wash: `<div {...fxRow} …>`. */
export const fxRow = { 'data-fx-row': '' } as const;

/** The wash of a row that gained or lost a place; put it first in the row. */
export function RowWash({ events }: Readonly<{ events: RowEvents }>): ReactNode {
  const place = events.place;
  if (place === null) return null;
  return <span key={place.id} className={`fx-wash fx-wash--${place.kind}`} aria-hidden="true" />;
}

/** A lap time that glows once when it is a new best; `children` is the time. */
export function LapFx({ events, children }: Readonly<{ events: RowEvents; children: ReactNode }>): ReactNode {
  const lap = events.lap;
  if (lap === null) return children;
  return (
    <span key={lap.id} className={`fx-lap fx-lap--${lap.kind}`}>
      {children}
    </span>
  );
}
