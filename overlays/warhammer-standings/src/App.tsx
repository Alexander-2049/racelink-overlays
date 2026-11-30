import { useRef, type CSSProperties, type ReactNode } from 'react';
import type { DriverTelemetry, RacelinkOverlay } from '@racelink/overlay';
import {
  buildStandings,
  gainHistory,
  SessionPhaseTracker,
  type GapCell,
  type StandingsGroupModel,
  type StandingsRowModel,
} from '../../../racelink/src/renderer/widgets/overlays/streamer-common/index.ts';
import { Brand } from '../../../racelink/src/renderer/widgets/overlays/warhammer-common/Brand';
import {
  formatGap,
  formatIRating,
  formatLapTime,
  formatLicence,
  formatName,
  formatPitTime,
  formatSof,
  safeColor,
  textOn,
} from '../../../racelink/src/renderer/widgets/overlays/warhammer-common/format.ts';
import { IconTrendDown, IconTrendUp } from '../../../racelink/src/renderer/widgets/overlays/warhammer-common/Icons';
import {
  InfoStrip,
  type InfoId,
} from '../../../racelink/src/renderer/widgets/overlays/warhammer-common/InfoStrip';
import { Root } from '../../../racelink/src/renderer/widgets/overlays/warhammer-common/Root';
import {
  historyText,
  historyTone,
} from '../../../racelink/src/renderer/widgets/overlays/warhammer-common/sessionInfo.ts';
import { useOverlay } from '../../../racelink/src/renderer/widgets/overlays/warhammer-common/useOverlay';
import { standingsColumnHasData as columnHasData } from '../../../racelink/src/renderer/widgets/overlays/warhammer-common/columnData.ts';
import { fitBoardAttribute, fitCutAttribute, fitGroupAttribute, fitRowAttribute, useFitBoard, useViewportSize } from '../../../racelink/src/renderer/widgets/overlays/streamer-common/motion/useFitBoard.ts';
import type { BoardShape } from '../../../racelink/src/renderer/widgets/overlays/streamer-common/motion/fitBoard.ts';
import { emOf, fitColumns } from '../../../racelink/src/renderer/widgets/overlays/streamer-common/motion/fitColumns.ts';
import { useRowEvents, type RowEventsOf } from '../../../racelink/src/renderer/widgets/overlays/streamer-common/motion/useRowEvents.ts';
import { fxRow, LapFx, RowWash } from '../../../racelink/src/renderer/widgets/overlays/streamer-common/motion/RowFx';
import { ghostStyle, rowKeyAttribute, useTableMotion } from '../../../racelink/src/renderer/widgets/overlays/streamer-common/motion/useTableMotion.ts';
import type { Box } from '../../../racelink/src/renderer/widgets/overlays/streamer-common/motion/rowPlan.ts';
import type { Settings } from './racelink-settings';
import { classOrOverallPlace } from '../../../racelink/src/renderer/widgets/overlays/model/liveOrder.ts';

type Column = Settings['columns'][number]['id'];

/** A row with the group it is in: what motion keeps to draw a row that left. */
type Entry = Readonly<{ row: StandingsRowModel; at: number; cut: boolean }>;

const renderHz = 10;

/** Widths of the columns, in em of the overlay's font size. */
const widths: Readonly<Record<Column, string>> = {
  position: '1.7em',
  gain: '2.4em',
  classStripe: '0.35em',
  number: '2.7em',
  name: 'minmax(8em, 15em)',
  brand: '1.5em',
  ratings: 'max-content',
  ratingChange: '2.6em',
  pitState: '2.4em',
  gap: '3.9em',
  interval: '3.6em',
  lapTime: '4.2em',
  pitLap: '2.7em',
  pitTime: '3em',
  gainHistory: 'max-content',
};

/** Columns a narrow window leaves out first, so the text keeps its size. */
const dropOrder: readonly Column[] = [
  'gainHistory',
  'ratingChange',
  'pitLap',
  'pitTime',
  'brand',
  'interval',
  'pitState',
  'gain',
  'number',
  'classStripe',
  'ratings',
];

const gapText = (cell: GapCell, leaderLabel: string, decimals: number): string => {
  switch (cell.kind) {
    case 'leader':
      return leaderLabel;
    case 'laps':
      return `${String(cell.laps)}L`;
    case 'seconds':
      return formatGap(cell.seconds, decimals);
    case 'none':
      return '';
  }
};

function Cell({
  column,
  row,
  reference,
  settings,
  isRace,
  isTeam,
  eventsOf,
}: Readonly<{
  column: Column;
  row: StandingsRowModel;
  reference: DriverTelemetry | undefined;
  settings: Settings;
  isRace: boolean;
  isTeam: boolean;
  eventsOf: RowEventsOf;
}>): ReactNode {
  const { driver } = row;
  const iracing = driver.ext.iracing;
  switch (column) {
    case 'position':
      return <span className="wh-mono wh-pos">{row.position}</span>;
    case 'gain': {
      const change = row.positionChange;
      if (change === null || change === 0) return <span />;
      return (
        <span className={change > 0 ? 'wh-gain wh-good' : 'wh-gain wh-bad'}>
          {change > 0 ? <IconTrendUp /> : <IconTrendDown />}
          <span className="wh-mono">{Math.abs(change)}</span>
        </span>
      );
    }
    case 'classStripe':
      return <span className="wh-stripe" style={{ background: safeColor(driver.classColor, '#888') }} />;
    case 'number':
      return <span className="wh-mono wh-dim">#{driver.carNumber}</span>;
    case 'name':
      return (
        <span className="wh-name wh-ellipsis">
          {isTeam && driver.teamName !== ''
            ? driver.teamName
            : formatName(driver, settings.nameFormat)}
        </span>
      );
    case 'brand':
      return <Brand carId={driver.carId} carName={driver.carName} />;
    case 'ratings': {
      const licence = settings.showLicence
        ? formatLicence(iracing?.license, settings.licenceFormat)
        : '';
      const rating = settings.showIRating ? formatIRating(iracing?.iRating, settings.iRatingFormat) : '';
      if (licence === '' && rating === '') return <span />;
      const color = safeColor(iracing?.license.color, '#0153db');
      return (
        <span
          className="wh-pair wh-mono"
          style={
            {
              '--wh-licence': color,
              '--wh-licence-fg': textOn(color),
              // Characters of the longest licence in the chosen format (A4.8, 4.8, A).
              '--wh-lic-ch': settings.licenceFormat === 'classRating' ? 4 : settings.licenceFormat === 'rating' ? 3 : 1,
            } as CSSProperties
          }
        >
          {licence !== '' && <span className="wh-licence">{licence}</span>}
          {rating !== '' && (
            <span className={licence === '' ? 'wh-irating wh-irating--solo' : 'wh-irating'}>
              {rating}
            </span>
          )}
        </span>
      );
    }
    case 'ratingChange': {
      const change = isRace ? iracing?.iRatingChange : null;
      if (change === null || change === undefined) return <span />;
      return (
        <span className={change >= 0 ? 'wh-mono wh-good' : 'wh-mono wh-bad'}>
          {change > 0 ? '+' : ''}
          {change}
        </span>
      );
    }
    case 'pitState':
      return row.pit === 'none' ? (
        <span />
      ) : (
        <span className="wh-tag wh-tag--pit wh-label fx-pop">{row.pit === 'towing' ? 'TOW' : 'PIT'}</span>
      );
    case 'gap':
      return <span className="wh-mono wh-num">{gapText(row.gap, 'GAP', settings.gapDecimals)}</span>;
    case 'interval':
      return (
        <span className="wh-mono wh-num">{gapText(row.interval, 'INT', settings.gapDecimals)}</span>
      );
    case 'lapTime': {
      const seconds = isRace ? driver.lastLapSeconds : driver.bestLapSeconds;
      if (seconds === null) return <span />;
      let tone = '';
      if (settings.highlightBest && driver.bestLapSeconds === seconds) {
        tone = driver.hasClassBestLap || driver.hasSessionBestLap ? 'wh-bestlap' : 'wh-good';
      }
      return (
        <span className={`wh-mono wh-num ${tone}`}>
          <LapFx events={eventsOf(String(driver.carIdx))}>{formatLapTime(seconds, settings.lapTimeDecimals)}</LapFx>
        </span>
      );
    }
    case 'pitLap':
      return driver.pit.lastStopLap === null ? (
        <span />
      ) : (
        <span className="wh-tag wh-tag--lap wh-mono">L{driver.pit.lastStopLap}</span>
      );
    case 'pitTime': {
      const live = driver.onPitRoad && driver.pit.timeInPitSeconds !== null;
      const seconds = live ? driver.pit.timeInPitSeconds : driver.pit.lastStopSeconds;
      return (
        <span className={live ? 'wh-mono wh-num wh-warn' : 'wh-mono wh-num wh-dim'}>
          {formatPitTime(seconds)}
        </span>
      );
    }
    case 'gainHistory': {
      const laps = Math.max(1, Math.round(settings.gainHistoryLaps));
      if (row.isReference)
        return (
          <span className="wh-history">
            {Array.from({ length: laps }, (_, index) => (
              <span key={index} className="wh-mono wh-dim">
                ∞
              </span>
            ))}
          </span>
        );
      const values = gainHistory(driver, reference, laps);
      return (
        <span className="wh-history">
          {Array.from({ length: laps }, (_, index) => {
            const value = values[index] ?? null;
            if (value === null) return <span key={index} className="wh-mono" />;
            const tone = historyTone(value);
            return (
              <span
                key={index}
                className={`wh-mono ${tone === 'quicker' ? 'wh-bad' : tone === 'slower' ? 'wh-good' : 'wh-dim'}`}
              >
                {historyText(value)}
              </span>
            );
          })}
        </span>
      );
    }
  }
}

function ClassHeader({ group }: Readonly<{ group: StandingsGroupModel }>) {
  const sof = group.strengthOfField === null ? '' : formatSof(group.strengthOfField);
  return (
    <div className="wh-classhead">
      <span className="wh-stripe" style={{ background: safeColor(group.color, '#888') }} />
      <span className="wh-label">{group.className}</span>
      {sof !== '' && <span className="wh-mono wh-dim">SOF {sof}</span>}
      <span className="wh-mono wh-dim">{group.driverCount}</span>
    </div>
  );
}

export default function App({ overlay }: Readonly<{ overlay: RacelinkOverlay<Settings> }>) {
  const { telemetry, settings, editMode } = useOverlay(overlay, renderHz);
  const viewport = useViewportSize();
  const historyLaps = Math.max(1, Math.round(settings.gainHistoryLaps));
  const configured = fitColumns({
    columns: settings.columns.filter((column) => column.visible).map((column) => column.id),
    widthEm: (column) =>
      column === 'gainHistory' ? historyLaps * 2.4 : column === 'ratings' ? 6.5 : emOf(widths[column], 8),
    dropOrder,
    gapEm: 0.55,
    paddingEm: 1.4,
    fontPx: settings.fontSize,
    viewportWidth: viewport.width,
  });
  // The fit plans the rows from the shape of the table for each row count (shapeOf, below).
  const fit = useFitBoard(configured.join(), 10, 1, {
    shapeOf: (n) => shapeOf(n),
    most: telemetry.drivers.length,
  });
  const tracker = useRef(new SessionPhaseTracker());
  const { session, drivers } = telemetry;

  const referenceCarIdx = session.focusedCarIdx ?? session.playerCarIdx;
  const reference = drivers.find((driver) => driver.carIdx === referenceCarIdx);
  const competitors = drivers.filter((driver) => !driver.isPaceCar && !driver.isSpectator);
  const phase = tracker.current.update({
    session,
    reference,
    leaderLapsCompleted: competitors.reduce((best, driver) => Math.max(best, driver.lapsCompleted), 0),
  });
  const standingsFor = (maxRows: number) =>
    buildStandings({
      drivers,
      classes: session.classes,
      referenceCarIdx,
      sessionType: session.type,
      phase,
      options: {
        topRows: settings.topRows,
        bottomRows: settings.bottomRows,
        numClasses: settings.numClasses,
        multiclassRows: settings.multiclassRows,
        condensed: settings.condensed,
        maxRows,
      },
    });
  const shapeOf = (n: number): BoardShape => {
    const planned = standingsFor(n);
    return {
      rows: planned.reduce((sum, group) => sum + group.rows.length, 0),
      groups: planned.length,
      cuts: settings.condensed ? planned.reduce((sum, group) => sum + group.rows.filter((row) => row.cutBelow).length, 0) : 0,
    };
  };
  const groups = standingsFor(fit.capacity);

  const isRace = session.type === 'race';
  const columnContext = {
    showLicence: settings.showLicence,
    showIRating: settings.showIRating,
    licenceFormat: settings.licenceFormat,
    iRatingFormat: settings.iRatingFormat,
    gainHistoryLaps: settings.gainHistoryLaps,
    isRace,
    reference,
  } as const;
  const entries: Entry[] = groups.flatMap((group) =>
    group.rows.map((row, at) => ({ row, at, cut: row.cutBelow })),
  );
  const motion = useTableMotion({
    items: entries,
    getKey: (entry) => String(entry.row.driver.carIdx),
    columns: configured,
    hasData: (id, entry) => columnHasData(id, entry.row, columnContext),
    animations: settings.animations,
    hideEmpty: settings.hideEmptyColumns,
    ghosts: true,
  });
  const columns = motion.columns;
  const eventsOf = useRowEvents(
    entries.map(({ row }) => ({
      key: String(row.driver.carIdx),
      place: row.position,
      lastLapSeconds: row.driver.lastLapSeconds,
      isPersonalBest: row.driver.bestLapSeconds !== null && row.driver.bestLapSeconds === row.driver.lastLapSeconds,
      isClassBest:
        row.driver.hasClassBestLap && row.driver.bestLapSeconds !== null && row.driver.bestLapSeconds === row.driver.lastLapSeconds,
    })),
    settings.animations,
  );
  // One fixed width for the pills' column, so a row with one pill or a short value never moves the columns after it.
  const licenceEm = settings.showLicence
    ? Math.max(2.6, (settings.licenceFormat === 'classRating' ? 4 : settings.licenceFormat === 'rating' ? 3 : 1) * 0.62 + 1)
    : 0;
  const ratingsEm = licenceEm + (settings.showIRating ? 5 * 0.62 + 1 : 0) + 0.1;
  const template = columns
    .map((column) =>
      column === 'ratings' ? motion.track(column, `${String(ratingsEm)}em`) : motion.track(column, widths[column], '5em'),
    )
    .join(' ');
  const leader = competitors.find(
    (driver) =>
      driver.classId === reference?.classId && classOrOverallPlace(driver) === 1,
  );
  const lap = isRace ? (leader?.lap ?? reference?.lap ?? null) : (reference?.lap ?? null);

  const renderRow = (entry: Entry, ghost?: Box) => {
    const { row } = entry;
    return (
      <div
        key={ghost === undefined ? row.driver.carIdx : `gone${String(row.driver.carIdx)}`}
        className={[
          'wh-row',
          row.isReference ? 'wh-row--ref fx-own' : '',
          row.pit !== 'none' && !row.isReference ? 'wh-row--inpit' : '',
          row.cutBelow && settings.condensed ? 'wh-row--cut' : '',
        ].join(' ')}
        style={{ gridTemplateColumns: template, ...(ghost === undefined ? undefined : ghostStyle(ghost)) }}
        {...{ [rowKeyAttribute]: String(row.driver.carIdx) }}
        {...fxRow}
        {...(ghost === undefined ? { [fitRowAttribute]: '' } : { 'data-fx-ghost': '' })}
        {...(ghost === undefined && row.cutBelow && settings.condensed ? { [fitCutAttribute]: '' } : {})}
      >
        {ghost === undefined && <RowWash events={eventsOf(String(row.driver.carIdx))} />}
        {columns.map((column) => (
          <Cell
            key={column}
            column={column}
            row={row}
            reference={reference}
            settings={settings}
            isRace={isRace}
            isTeam={session.isTeamRacing === true}
            eventsOf={eventsOf}
          />
        ))}
      </div>
    );
  };
  const body =
    groups.length === 0 ? (
      editMode ? <div className="wh-empty wh-dim">Waiting for the session</div> : null
    ) : (
      groups.map((group) => (
        <section key={group.classId ?? 'none'} className="wh-group" {...{ [fitGroupAttribute]: '' }}>
          {settings.classHeaders && <ClassHeader group={group} />}
          {group.rows.map((row, at) => renderRow({ row, at, cut: row.cutBelow }))}
        </section>
      ))
    );
  if (body === null) return null;

  return (
    <Root theme={settings.theme} opacity={settings.opacity} fontSize={settings.fontSize} className="wh-standings">
      <div ref={fit.ref} style={fit.style}>
      <div className="wh-panel" ref={motion.rootRef} {...{ [fitBoardAttribute]: '' }}>
        {settings.showHeader && (
          <div className="wh-head fx-carbon">
            <InfoStrip
              items={settings.headerItems as readonly Readonly<{ id: InfoId; visible: boolean }>[]}
              context={{
                telemetry,
                tempUnit: settings.tempUnit,
                clockMode: settings.clockMode,
                lapDecimals: settings.lapDecimals,
                lap,
                drivers: competitors.length,
              }}
            />
          </div>
        )}
        {body}
        {motion.ghosts.map((ghost) => renderRow(ghost.item, ghost.box))}
      </div>
      </div>
    </Root>
  );
}
