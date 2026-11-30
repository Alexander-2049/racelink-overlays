// The row events of a table (rowEvents.ts) for a React view. Off with the
// Animations setting or when the system asks for reduced motion.
import { useRef } from 'react';
import { noRowEvents, RowEventTracker, type RowEvents, type RowSample } from './rowEvents.ts';
import { prefersReducedMotion } from './useTableMotion.ts';

export type RowEventsOf = (key: string) => RowEvents;

export const useRowEvents = (samples: readonly RowSample[], enabled: boolean): RowEventsOf => {
  const tracker = useRef<RowEventTracker | null>(null);
  tracker.current ??= new RowEventTracker();
  // Fed while off too, so switching on does not fire for changes made meanwhile.
  const events = tracker.current.update(samples, performance.now());
  if (!enabled || prefersReducedMotion()) return () => noRowEvents;
  return (key) => events.get(key) ?? noRowEvents;
};
