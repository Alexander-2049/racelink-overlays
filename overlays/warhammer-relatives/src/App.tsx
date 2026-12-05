import type { CSSProperties, ReactNode } from 'react';
import type { RacelinkOverlay } from '@racelink/overlay';
import {
  buildRelatives,
  type RelativeRow,
} from '../../../racelink/src/renderer/widgets/overlays/streamer-common/index.ts';
import { Brand } from '../../../racelink/src/renderer/widgets/overlays/warhammer-common/Brand';
import {
  formatIRating,
  formatLicence,
  formatName,
  formatRelative,
  safeColor,
  textOn,
} from '../../../racelink/src/renderer/widgets/overlays/warhammer-common/format.ts';
import {
  InfoStrip,
  type InfoId,
} from '../../../racelink/src/renderer/widgets/overlays/warhammer-common/InfoStrip';
import { Root } from '../../../racelink/src/renderer/widgets/overlays/warhammer-common/Root';
import {
  lapCounterText,
  sessionClockText,
  sessionWord,
} from '../../../racelink/src/renderer/widgets/overlays/warhammer-common/sessionInfo.ts';
import {
  useNow,
  useOverlay,
} from '../../../racelink/src/renderer/widgets/overlays/warhammer-common/useOverlay';
import { relativesColumnHasData } from '../../../racelink/src/renderer/widgets/overlays/warhammer-common/columnData.ts';
import { fitBoardAttribute, fitRowAttribute, useFitBoard, useViewportSize } from '../../../racelink/src/renderer/widgets/overlays/streamer-common/motion/useFitBoard.ts';
import { emOf, fitColumns } from '../../../racelink/src/renderer/widgets/overlays/streamer-common/motion/fitColumns.ts';
import { rowKeyAttribute, useTableMotion } from '../../../racelink/src/renderer/widgets/overlays/streamer-common/motion/useTableMotion.ts';
import type { Settings } from './racelink-settings';
import { classOrOverallPlace } from '../../../racelink/src/renderer/widgets/overlays/model/liveOrder.ts';

type Column = Settings['columns'][number]['id'];

const renderHz = 15;

const widths: Readonly<Record<Column, string>> = {
  position: '1.8em',
  number: '3.2em',
  name: 'minmax(7em, 1fr)',
  brand: '1.5em',
  pitLap: '2.9em',
  ratings: 'max-content',
  time: '3.6em',
};

type CarRow = Extract<RelativeRow, { kind: 'car' }>;

/** Columns a narrow window leaves out first, so the text keeps its size. */
const dropOrder: readonly Column[] = ['brand', 'pitLap', 'number', 'ratings'];

function Cell({
  column,
  row,
  settings,
  isTeam,
  multiclass,
}: Readonly<{ column: Column; row: CarRow; settings: Settings; isTeam: boolean; multiclass: boolean }>): ReactNode {
  const { driver } = row;
  const iracing = driver.ext.iracing;
  switch (column) {
    case 'position':
      return <span className="wh-mono wh-pos">{classOrOverallPlace(driver) ?? ''}</span>;
    case 'number':
      return (
        <span
          className="wh-mono wh-num-car"
          style={multiclass ? ({ color: `color-mix(in srgb, ${safeColor(driver.classColor, '#888')} 78%, #fff)` } as CSSProperties) : undefined}
        >
          #{driver.carNumber}
        </span>
      );
    case 'name':
      return (
        <span className="wh-name wh-ellipsis">
          {isTeam && driver.teamName !== ''
            ? driver.teamName
            : formatName(driver, settings.nameFormat)}
          {settings.showPit && row.inPit && !row.isReference && (
            <span className="wh-tag wh-tag--pit wh-label wh-pit-tag">PIT</span>
          )}
        </span>
      );
    case 'brand':
      return <Brand carId={driver.carId} carName={driver.carName} />;
    case 'pitLap':
      return driver.pit.lastStopLap === null ? (
        <span />
      ) : (
        <span className="wh-tag wh-tag--lap wh-mono">L{driver.pit.lastStopLap}</span>
      );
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
    case 'time':
      return (
        <span className="wh-mono wh-time">
          {formatRelative(
            row.seconds === null ? null : -row.seconds,
            settings.timeDecimals,
            settings.signedTime,
          )}
        </span>
      );
  }
}

export default function App({ overlay }: Readonly<{ overlay: RacelinkOverlay<Settings> }>) {
  const { telemetry, settings, editMode } = useOverlay(overlay, renderHz);
  const now = useNow(1000);
  const viewport = useViewportSize();
  const configured = fitColumns({
    columns: settings.columns.filter((column) => column.visible).map((column) => column.id),
    widthEm: (column) => (column === 'ratings' ? 6.8 : emOf(widths[column], 7)),
    dropOrder,
    gapEm: 0.55,
    paddingEm: 1.2,
    fontPx: settings.fontSize,
    viewportWidth: viewport.width,
  });
  const fit = useFitBoard(configured.join(), 10, 1, {
    shapeOf: (n) => ({ rows: n, groups: 0, cuts: 0 }),
    most: Math.max(1, Math.round(settings.rows)),
  });
  const { session, drivers } = telemetry;

  const referenceCarIdx = session.focusedCarIdx ?? session.playerCarIdx;
  const reference = drivers.find((driver) => driver.carIdx === referenceCarIdx);
  const rows = buildRelatives({
    drivers,
    referenceCarIdx,
    sessionType: session.type,
    session,
    playerOnTrack: telemetry.car.isOnTrack,
    options: { rows: Math.max(1, Math.min(Math.round(settings.rows), fit.capacity)), excludePit: settings.excludePit, loneQualify: settings.loneQualify },
  });
  const columnContext = {
    showLicence: settings.showLicence,
    showIRating: settings.showIRating,
    licenceFormat: settings.licenceFormat,
    iRatingFormat: settings.iRatingFormat,
    gainHistoryLaps: 0,
    isRace: session.type === 'race',
    reference,
  } as const;
  const multiclass = new Set(drivers.filter((driver) => !driver.isPaceCar).map((driver) => driver.classId)).size > 1;
  const motion = useTableMotion({
    items: rows,
    getKey: (row) => (row.kind === 'empty' ? `e${String(row.index)}` : String(row.driver.carIdx)),
    columns: configured,
    hasData: (id, row) => relativesColumnHasData(id, row, columnContext),
    animations: settings.animations,
    hideEmpty: settings.hideEmptyColumns,
  });
  if (rows.length === 0)
    return editMode ? (
      <Root theme={settings.theme} opacity={settings.opacity} fontSize={settings.fontSize}>
        <div className="wh-empty wh-dim">Waiting for the session</div>
      </Root>
    ) : null;

  const columns = motion.columns;
  // One fixed width for the pills' column, so a row with one pill or a short value never moves the columns after it.
  const licenceEm = settings.showLicence
    ? Math.max(2.6, (settings.licenceFormat === 'classRating' ? 4 : settings.licenceFormat === 'rating' ? 3 : 1) * 0.62 + 1)
    : 0;
  const ratingsEm = licenceEm + (settings.showIRating ? 5 * 0.62 + 1 : 0) + 0.1;
  const template = columns
    .map((column) =>
      column === 'ratings' ? motion.track(column, `${String(ratingsEm)}em`) : motion.track(column, widths[column], '4em'),
    )
    .join(' ');
  const competitors = drivers.filter((driver) => !driver.isPaceCar && !driver.isSpectator).length;

  return (
    <Root theme={settings.theme} opacity={settings.opacity} fontSize={settings.fontSize} className="wh-relatives">
      <div ref={fit.ref} style={fit.style}>
      <div className="wh-panel" {...{ [fitBoardAttribute]: '' }}>
        {settings.showHeader && (
          <div className="wh-head fx-carbon">
            <InfoStrip
              items={settings.headerItems as readonly Readonly<{ id: InfoId; visible: boolean }>[]}
              context={{
                telemetry,
                tempUnit: settings.tempUnit,
                clockMode: settings.clockMode,
                lapDecimals: settings.lapDecimals,
                lap: reference?.lap ?? null,
                drivers: competitors,
                clockSource: settings.clockSource,
                hour12: settings.hour12,
                now,
              }}
            />
          </div>
        )}
        <div className="wh-rows" ref={motion.rootRef}>
          {rows.map((row) => {
            if (row.kind === 'empty')
              return (
                <div
                  key={`empty-${String(row.index)}`}
                  className="wh-row wh-row--empty"
                  {...{ [rowKeyAttribute]: `e${String(row.index)}`, [fitRowAttribute]: '' }}
                />
              );
            const tone = row.isReference
              ? 'wh-row--ref fx-own'
              : settings.colorByLap && row.lapping
                ? 'wh-row--lapping'
                : settings.colorByLap && row.lapped
                  ? 'wh-row--lapped'
                  : '';
            const dim = settings.showPit && row.inPit && !row.isReference ? 'wh-row--pit' : '';
            return (
              <div
                key={row.driver.carIdx}
                className={`wh-row ${tone} ${dim}`}
                style={{ gridTemplateColumns: template }}
                {...{ [rowKeyAttribute]: String(row.driver.carIdx), [fitRowAttribute]: '' }}
              >
                {columns.map((column) => (
                  <Cell
                    key={column}
                    column={column}
                    row={row}
                    settings={settings}
                    isTeam={session.isTeamRacing === true}
                    multiclass={multiclass}
                  />
                ))}
              </div>
            );
          })}
        </div>
        {settings.showFooter && (
          <div className="wh-foot">
            <span>
              <span className="wh-dim">Lap </span>
              <span className="wh-mono">
                {lapCounterText(reference?.lap ?? null, session, settings.lapDecimals)}
              </span>
            </span>
            <span>
              <span className="wh-dim">{sessionWord(session.type)} </span>
              <span className="wh-mono">{sessionClockText(session, settings.clockMode)}</span>
            </span>
          </div>
        )}
      </div>
      </div>
    </Root>
  );
}
