import { useMemo } from 'react';
import clsx from 'clsx';
import { addDays, toISODate, weekdayJP } from '../../lib/date';
import { dayIntensity, sessionsByDate } from './compute';
import type { ISODate, RunSession } from '../../lib/types';

interface Props {
  sessions: RunSession[];
  today: ISODate;
  weeks?: number;
  onSelectDate?: (date: ISODate) => void;
}

const levelClass = [
  'bg-warm-gray-100',
  'bg-relax-orange-100',
  'bg-relax-orange-300',
  'bg-relax-orange-500',
  'bg-relax-orange-700',
];

export const HeatmapCalendar = ({
  sessions,
  today,
  weeks = 12,
  onSelectDate,
}: Props) => {
  const grid = useMemo(() => {
    const map = sessionsByDate(sessions);
    const endDate = today;
    const [y, m, d] = endDate.split('-').map(Number);
    const endDow = new Date(y, m - 1, d).getDay();
    const lastSat = addDays(endDate, 6 - endDow);
    const start = addDays(lastSat, -(weeks * 7) + 1);

    const cells: { date: ISODate; intensity: number; future: boolean }[][] = [];
    let cursor = start;
    for (let w = 0; w < weeks; w++) {
      const col: typeof cells[number] = [];
      for (let dow = 0; dow < 7; dow++) {
        const future = cursor > today;
        const intensity = future ? 0 : dayIntensity(map.get(cursor) ?? []);
        col.push({ date: cursor, intensity, future });
        cursor = addDays(cursor, 1);
      }
      cells.push(col);
    }
    return cells;
  }, [sessions, today, weeks]);

  return (
    <div className="flex gap-1">
      <div className="flex flex-col gap-1 mr-1 text-[10px] text-warm-gray-400 pt-1">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-4 leading-4">
            {i % 2 === 1 ? weekdayJP(toISODate(new Date(2024, 0, 7 + i))) : ''}
          </div>
        ))}
      </div>
      {grid.map((col, ci) => (
        <div key={ci} className="flex flex-col gap-1">
          {col.map((cell) => (
            <button
              type="button"
              key={cell.date}
              disabled={cell.future || !onSelectDate}
              onClick={() => onSelectDate?.(cell.date)}
              title={`${cell.date} (達成度${cell.intensity})`}
              className={clsx(
                'w-4 h-4 rounded-sm transition',
                cell.future ? 'bg-transparent border border-warm-gray-100' : levelClass[cell.intensity],
                cell.date === today && 'ring-2 ring-relax-orange-700',
              )}
            />
          ))}
        </div>
      ))}
    </div>
  );
};
