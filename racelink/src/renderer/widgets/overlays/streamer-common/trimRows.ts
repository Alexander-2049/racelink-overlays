// Shortens a standings table to the rows the window has room for. The
// focused car and the leader stay longest; other classes give up rows first,
// then the rows farthest from the focused car. Pure.
import type { GroupPlacement, StandingsGroupModel, StandingsRowModel } from './standingsModel.ts';

/**
 * How much a row is worth keeping. In the focused car's class: the car itself,
 * then its leader, then the cars nearest to it and the top places; in the
 * other classes: their leader, then their next places. So a short window keeps
 * the battle around you and every class's leader before more of either.
 */
const rowValue = (index: number, referenceAt: number, isMain: boolean): number => {
  if (!isMain) return 81 - 9 * index;
  if (index === referenceAt) return 101;
  if (index === 0) return 100;
  const near = referenceAt < 0 ? 0 : 96 - 4 * Math.abs(index - referenceAt);
  return Math.max(near, 90 - 6 * index);
};

const remark = (rows: readonly StandingsRowModel[]): StandingsRowModel[] => {
  const condensed = rows.some((row) => row.groupPlacement !== null);
  return rows.map((row, at) => {
    const next = rows[at + 1];
    const placement: GroupPlacement = !condensed
      ? null
      : rows.length === 1
        ? 0
        : at === 0
          ? 1
          : at === rows.length - 1
            ? -1
            : null;
    return {
      ...row,
      cutBelow: next !== undefined && next.position !== row.position + 1,
      groupPlacement: placement,
    };
  });
};

export const limitStandingsRows = (
  groups: readonly StandingsGroupModel[],
  maxRows: number,
): StandingsGroupModel[] => {
  const limit = Math.max(1, Math.floor(maxRows));
  const total = groups.reduce((sum, group) => sum + group.rows.length, 0);
  if (total <= limit) return [...groups];
  const main = Math.max(
    0,
    groups.findIndex((group) => group.isReferenceClass),
  );
  const ranked = groups.flatMap((group, groupAt) => {
    const referenceAt = group.rows.findIndex((row) => row.isReference);
    return group.rows.map((row, index) => ({
      groupAt,
      row,
      value: rowValue(index, referenceAt, groupAt === main),
      // Ties: the earlier class, then the higher place, stays.
      order: groupAt * 1000 + index,
    }));
  });
  ranked.sort((a, b) => b.value - a.value || a.order - b.order);
  const kept = new Set(ranked.slice(0, limit).map((entry) => entry.row));
  return groups.flatMap((group) => {
    const rows = group.rows.filter((row) => kept.has(row));
    return rows.length === 0 ? [] : [{ ...group, rows: remark(rows) }];
  });
};
