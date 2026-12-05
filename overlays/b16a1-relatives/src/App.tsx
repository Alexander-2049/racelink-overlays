import type { RacelinkOverlay } from '@racelink/overlay';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { carLogoUrl, flagUrl, useAssetTables } from '../../../racelink/src/renderer/widgets/overlays/b16a1-common/assets';
import type { AssetTables } from '../../../racelink/src/renderer/widgets/overlays/b16a1-common/assetTables.ts';
import { relativesColumnHasData } from '../../../racelink/src/renderer/widgets/overlays/b16a1-common/columnData.ts';
import { alignStyle, fitBoardAttribute, fitRowAttribute, useFitBoard, useViewportSize } from '../../../racelink/src/renderer/widgets/overlays/streamer-common/motion/useFitBoard.ts';
import { emOf, fitColumns } from '../../../racelink/src/renderer/widgets/overlays/streamer-common/motion/fitColumns.ts';
import { rowKeyAttribute, useTableMotion } from '../../../racelink/src/renderer/widgets/overlays/streamer-common/motion/useTableMotion.ts';
import {
  AirIcon,
  ChevronDown,
  ChevronUp,
  ClockIcon,
  DropIcon,
  FuelIcon,
  IncidentIcon,
  TrackIcon,
} from '../../../racelink/src/renderer/widgets/overlays/b16a1-common/icons';
import {
  clockTime,
  driverName,
  durationShort,
  percentText,
  ratingText,
  temperatureText,
  timeOfDay,
} from '../../../racelink/src/renderer/widgets/overlays/b16a1-common/format.ts';
import {
  footerLap,
  fuelFraction,
  incidentsText,
  relativeGapText,
  rowTone,
} from '../../../racelink/src/renderer/widgets/overlays/b16a1-common/relativesView.ts';
import { referenceCarIdx } from '../../../racelink/src/renderer/widgets/overlays/b16a1-common/standingsView.ts';
import { themeVars } from '../../../racelink/src/renderer/widgets/overlays/b16a1-common/themes.ts';
import { useOverlay } from '../../../racelink/src/renderer/widgets/overlays/b16a1-common/useOverlay';
import { buildRelatives } from '../../../racelink/src/renderer/widgets/overlays/streamer-common/index.ts';
import type { Settings } from './racelink-settings';
import { classOrOverallPlace } from '../../../racelink/src/renderer/widgets/overlays/model/liveOrder.ts';

type Overlay = RacelinkOverlay<Settings>;
type ColumnId = Settings['columns'][number]['id'];

/** Columns a narrow window leaves out first, so the text keeps its size. */
const dropOrder: readonly ColumnId[] = ['flag', 'brand', 'licence', 'number', 'rating'];

const widths: Readonly<Record<ColumnId, string>> = {
  position: '1.4em',
  number: '3em',
  flag: '1.5em',
  name: 'minmax(8em, 1fr)',
  brand: '1.5em',
  licence: '3.3em',
  rating: '6.6em',
  gap: '3em',
};

/** The real clock, ticking once a second while it is shown. */
const useWallClock = (on: boolean): number => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!on) return;
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => {
      window.clearInterval(timer);
    };
  }, [on]);
  return now;
};

export default function App({ overlay }: Readonly<{ overlay: Overlay }>) {
  const { telemetry, settings, editMode } = useOverlay(overlay, 10);
  const assets = useAssetTables();
  const now = useWallClock(settings.clock === 'real');
  const { drivers, session, weather, fuel } = telemetry;
  const referenceIdx = referenceCarIdx(drivers);
  const reference = drivers.find((driver) => driver.carIdx === referenceIdx);
  const player = drivers.find((driver) => driver.isPlayer);
  const viewport = useViewportSize();
  // The iRating pill is as wide as the longest rating and change of the field,
  // so every row's pill is the same and nothing stretches it: no empty middle.
  const compactRating = settings.ratingFormat === 'compact';
  const ratings = drivers.flatMap((driver) => {
    const iracing = driver.ext.iracing;
    return iracing && iracing.iRating !== null ? [{ rating: iracing.iRating, change: iracing.iRatingChange }] : [];
  });
  const valueChars = Math.max(3, ...ratings.map((entry) => ratingText(entry.rating, compactRating).length));
  const changes = ratings.flatMap((entry) => (entry.change === null ? [] : [Math.abs(entry.change)]));
  const changeChars = changes.length === 0 ? 0 : Math.max(1, ...changes.map((change) => String(change).length));
  // Tabular digits are about 0.58em; the pill pads 0.4em each side, the change takes 0.25em of gap and a 0.8em arrow.
  const ratingEm = 0.8 + valueChars * 0.6 + (changeChars > 0 ? 0.25 + 0.8 + changeChars * 0.6 : 0);
  const widthOf = (id: ColumnId): string => (id === 'rating' ? `${ratingEm.toFixed(2)}em` : widths[id]);
  const configured = fitColumns({
    columns: settings.columns.filter((column) => column.visible).map((column) => column.id),
    widthEm: (column) => emOf(widthOf(column), 8),
    dropOrder,
    gapEm: 0.5,
    paddingEm: 1.6,
    fontPx: settings.fontSize,
    viewportWidth: viewport.width,
  });
  const fit = useFitBoard(configured.join(), 10, 1, {
    shapeOf: (n) => ({ rows: n, groups: 0, cuts: 0 }),
    most: Math.max(1, Math.round(settings.rows)),
  });
  // Fewer rows when the window is short; the focused car stays in the middle.
  const rowLimit = Math.max(1, Math.min(Math.round(settings.rows), fit.capacity));
  const rows = buildRelatives({
    drivers,
    referenceCarIdx: referenceIdx,
    sessionType: session.type,
    session,
    playerOnTrack: player !== undefined && player.trackSurface === 'onTrack',
    options: {
      rows: rowLimit,
      excludePit: settings.excludePit,
      loneQualify: settings.loneQualify,
    },
  });
  const pictures = {
    flag: (id: number | null | undefined) => flagUrl(assets, id) !== null,
    brand: (id: number | null | undefined) => carLogoUrl(assets, id ?? null) !== null,
  };
  const motion = useTableMotion({
    items: rows,
    getKey: (row) => (row.kind === 'empty' ? `e${String(row.index)}` : String(row.driver.carIdx)),
    columns: configured,
    hasData: (id, row) => relativesColumnHasData(id, row.kind === 'car' ? row : null, pictures),
    animations: settings.animations,
    hideEmpty: settings.hideEmptyColumns,
  });
  const columns = motion.columns;
  const template = columns.map((id) => motion.track(id, widthOf(id), '8em')).join(' ');
  const fahrenheit = settings.temperatureUnit === 'f';
  const referenceClass = reference?.classId ?? null;
  const classInfo = session.classes.find((info) => info.classId === referenceClass);
  const sof = classInfo?.strengthOfField ?? session.strengthOfField;

  const left = ((): ReactNode => {
    switch (settings.headerLeft) {
      case 'fuel': {
        const fraction = fuelFraction(fuel.levelLiters, fuel.capacityLiters);
        return fraction === null ? null : (
          <>
            <FuelIcon />
            {percentText(fraction)}
          </>
        );
      }
      case 'airTemp':
        return weather.airTemperatureC === null ? null : (
          <>
            <AirIcon />
            {temperatureText(weather.airTemperatureC, fahrenheit)}
          </>
        );
      case 'trackTemp':
        return weather.trackTemperatureC === null ? null : (
          <>
            <TrackIcon />
            {temperatureText(weather.trackTemperatureC, fahrenheit)}
          </>
        );
      case 'humidity':
        return weather.humidityFraction === null ? null : (
          <>
            <DropIcon />
            {percentText(weather.humidityFraction)}
          </>
        );
      case 'off':
        return null;
    }
  })();
  const incidents = settings.showIncidents ? incidentsText(session.ext.iracing?.incidents ?? null) : '';
  const date = new Date(now);
  const clock =
    settings.clock === 'off'
      ? ''
      : settings.clock === 'sim'
        ? timeOfDay(session.timeOfDaySeconds, settings.clock12)
        : timeOfDay((date.getHours() * 60 + date.getMinutes()) * 60, settings.clock12);
  const showSof = settings.showSof && sof !== null;
  const hasHeader = settings.showHeader && (left !== null || showSof || incidents !== '' || clock !== '');

  const timeLeft = clockTime(session.timeRemainingSeconds);
  const total = durationShort(session.sessionDurationSeconds);
  const lap = footerLap(session);

  return (
    <div
      className="b-root rl-root"
      style={
        {
          ...themeVars(settings.theme, settings.opacity),
          fontSize: `${String(settings.fontSize)}px`,
          '--ir-value': `${String(valueChars)}ch`,
          '--ir-change': `${String(changeChars)}ch`,
        } as CSSProperties
      }
    >
      <div ref={fit.ref} style={{ ...fit.style, ...alignStyle(settings.align) }}>
        <div className="rl-panel b-panel" {...{ [fitBoardAttribute]: '' }}>
          {hasHeader && (
            <div className="rl-header fx-carbon">
              <span className="rl-h-item">{left}</span>
              <span className="rl-h-item">{showSof ? `SOF ${String(sof)}` : ''}</span>
              <span className="rl-h-item">
                {incidents !== '' && (
                  <>
                    <IncidentIcon />
                    {incidents}
                  </>
                )}
              </span>
              <span className="rl-h-item">
                {clock !== '' && (
                  <>
                    <ClockIcon />
                    {clock}
                  </>
                )}
              </span>
            </div>
          )}
          <div className="rl-rows" ref={motion.rootRef}>
            {rows.length === 0 && editMode && <div className="b-hint">Relatives appear when you drive.</div>}
            {rows.map((row) => {
              if (row.kind === 'empty')
                return (
                  <div
                    key={`e${String(row.index)}`}
                    className="rl-row is-empty"
                    {...{ [rowKeyAttribute]: `e${String(row.index)}`, [fitRowAttribute]: '' }}
                  />
                );
              const { driver } = row;
              const tone = rowTone(row, settings.colorByLap);
              return (
                <div
                  key={driver.carIdx}
                  className={`rl-row tone-${tone}${tone === 'reference' ? ' fx-own' : ''}${row.inPit && settings.showPitBadge ? ' in-pit' : ''}`}
                  style={{ gridTemplateColumns: template, '--cls': driver.classColor } as CSSProperties}
                  {...{ [rowKeyAttribute]: String(driver.carIdx), [fitRowAttribute]: '' }}
                >
                  {columns.map((id) => (
                    <Cell key={id} id={id} row={row} settings={settings} assets={assets} />
                  ))}
                </div>
              );
            })}
          </div>
          {settings.showFooter && (lap !== '' || timeLeft !== '') && (
            <div className="rl-footer">
              <span>{lap === '' ? '' : `Lap: ${lap}`}</span>
              <span>{timeLeft === '' ? '' : `Race: ${timeLeft}${total === '' ? '' : `/${total}`}`}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

type RowOf = Extract<ReturnType<typeof buildRelatives>[number], { kind: 'car' }>;

function Cell({
  id,
  row,
  settings,
  assets,
}: Readonly<{ id: ColumnId; row: RowOf; settings: Settings; assets: AssetTables }>) {
  const { driver } = row;
  switch (id) {
    case 'position':
      return <span className="rl-pos">{classOrOverallPlace(driver) ?? ''}</span>;
    case 'number':
      return <span className="rl-num">#{driver.carNumber}</span>;
    case 'flag': {
      const url = flagUrl(assets, driver.ext.iracing?.flairId);
      return url === null ? <span /> : <img className="rl-flag" src={url} alt="" />;
    }
    case 'name':
      return (
        <span className="rl-name">
          {driverName(driver, settings.nameFormat)}
          {settings.showPitBadge && row.inPit && <b className="rl-pit">PIT</b>}
          {settings.showLapMarks && (row.lapping || row.lapped) && (
            <b className="rl-lap">{row.lapping ? '+1 L' : '-1 L'}</b>
          )}
        </span>
      );
    case 'brand': {
      const url = carLogoUrl(assets, driver.carId);
      return url === null ? <span /> : <img className="rl-brand" src={url} alt="" />;
    }
    case 'licence': {
      const licence = driver.ext.iracing?.license;
      if (!licence || licence.safetyRating === null) return <span />;
      return (
        <span className="rl-lic" style={licence.color ? ({ '--lic': licence.color } as CSSProperties) : undefined}>
          {licence.className}
          {licence.safetyRating.toFixed(1)}
        </span>
      );
    }
    case 'rating': {
      const iracing = driver.ext.iracing;
      if (!iracing || iracing.iRating === null) return <span />;
      const change = iracing.iRatingChange;
      return (
        <span className="rl-ir">
          <span className="rl-ir-value">{ratingText(iracing.iRating, settings.ratingFormat === 'compact')}</span>
          {change !== null &&
            (change === 0 ? (
              // No change yet: the same room, so the ratings stay in one column.
              <span className="rl-ir-change" />
            ) : (
              <span className={change > 0 ? 'b-good rl-ir-change' : 'b-bad rl-ir-change'}>
                {change > 0 ? <ChevronUp /> : <ChevronDown />}
                <span>{Math.abs(change)}</span>
              </span>
            ))}
        </span>
      );
    }
    case 'gap':
      return <span className="rl-gap">{relativeGapText(row.seconds, row.isReference)}</span>;
  }
}
