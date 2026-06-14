import { useMemo, useState } from 'react';
import { ScreenShell } from '../components/ScreenShell';
import { HeatmapCalendar } from '../features/streak/HeatmapCalendar';
import { useAppData } from '../stores/useAppData';
import { dayKey, formatHMS, formatJPDate } from '../lib/date';
import type { ISODate } from '../lib/types';
import type { NavigateFn } from '../hooks/useScreen';

interface Props {
  navigate: NavigateFn;
  now: number;
}

export const History = ({ navigate, now }: Props) => {
  const { state } = useAppData();
  const today = dayKey(new Date(now), state.settings.dayBoundaryHour);
  const [selected, setSelected] = useState<ISODate | null>(null);

  const achievedDays = useMemo(
    () =>
      new Set(
        state.sessions
          .filter((s) => s.completedSets >= 1)
          .map((s) => s.date),
      ).size,
    [state.sessions],
  );

  const totalSets = useMemo(
    () => state.sessions.reduce((a, s) => a + s.completedSets, 0),
    [state.sessions],
  );

  const totalActive = useMemo(
    () => state.sessions.reduce((a, s) => a + s.totalActiveSec, 0),
    [state.sessions],
  );

  const selectedSessions = useMemo(
    () =>
      selected
        ? state.sessions.filter((s) => s.date === selected)
        : [],
    [selected, state.sessions],
  );

  return (
    <ScreenShell title="履歴" onBack={() => navigate('home')} gradient="plain">
      <div className="flex flex-col gap-6 pb-8">
        <div className="grid grid-cols-3 gap-3">
          <SmallStat label="達成日" value={`${achievedDays} 日`} />
          <SmallStat label="累計セット" value={`${totalSets}`} />
          <SmallStat label="累計時間" value={formatHMS(totalActive)} />
        </div>

        <div className="bg-white rounded-3xl p-4 border border-warm-gray-100 shadow-sm overflow-x-auto">
          <h2 className="text-sm text-warm-gray-500 mb-3">過去12週</h2>
          <HeatmapCalendar
            sessions={state.sessions}
            today={today}
            weeks={12}
            onSelectDate={setSelected}
          />
        </div>

        {selected && (
          <div className="bg-white rounded-3xl p-4 border border-warm-gray-100 shadow-sm">
            <h3 className="text-sm text-warm-gray-500 mb-2">
              {formatJPDate(selected)}
            </h3>
            {selectedSessions.length === 0 && (
              <div className="text-sm text-warm-gray-500">この日はラン記録なし</div>
            )}
            {selectedSessions.map((s) => (
              <div
                key={s.id}
                className="py-3 border-b last:border-0 border-warm-gray-100"
              >
                <div className="text-base font-medium text-warm-gray-900">
                  {s.completed ? '完走' : '途中'}
                  {s.emoji && <span className="ml-2">{s.emoji}</span>}
                </div>
                <div className="text-xs text-warm-gray-500 mt-0.5">
                  {s.preset.name}・{s.completedSets} / {s.preset.sets} セット・{formatHMS(s.totalActiveSec)}
                </div>
                {s.comment && (
                  <div className="text-sm text-warm-gray-700 mt-1">
                    {s.comment}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </ScreenShell>
  );
};

const SmallStat = ({ label, value }: { label: string; value: string }) => (
  <div className="bg-white rounded-2xl p-3 border border-warm-gray-100">
    <div className="text-[10px] text-warm-gray-500">{label}</div>
    <div className="text-lg font-medium text-relax-orange-700 mt-0.5 tabular-nums">
      {value}
    </div>
  </div>
);
