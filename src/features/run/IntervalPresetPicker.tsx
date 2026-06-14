import clsx from 'clsx';
import type { IntervalPreset } from '../../lib/types';
import { totalDurationSec, buildIntervalPhases } from '../timer/phaseBuilders';
import { formatHMS } from '../../lib/date';

interface Props {
  presets: IntervalPreset[];
  value: string;
  onChange: (id: string) => void;
}

export const IntervalPresetPicker = ({ presets, value, onChange }: Props) => {
  return (
    <div className="flex flex-col gap-3">
      {presets.map((p) => {
        const phases = buildIntervalPhases(p);
        const totalSec = totalDurationSec(phases);
        const selected = p.id === value;
        return (
          <button
            type="button"
            key={p.id}
            onClick={() => onChange(p.id)}
            className={clsx(
              'flex flex-col items-start text-left px-4 py-4 rounded-2xl transition active:scale-[0.99]',
              selected
                ? 'bg-relax-orange-500 text-white shadow-lg'
                : 'bg-white text-warm-gray-800 border border-warm-gray-100 hover:border-relax-orange-300',
            )}
          >
            <div className="flex w-full items-center justify-between">
              <span className="text-lg font-medium">{p.name}</span>
              <span className={clsx('text-sm', selected ? 'opacity-90' : 'text-warm-gray-500')}>
                合計 {formatHMS(totalSec)}
              </span>
            </div>
            <div className={clsx('text-xs mt-1', selected ? 'opacity-90' : 'text-warm-gray-500')}>
              走 {p.runSec}秒 / 歩 {p.walkSec}秒 × {p.sets}セット
              {p.warmupSec > 0 && `・W-up ${p.warmupSec}秒`}
              {p.cooldownSec > 0 && `・C-down ${p.cooldownSec}秒`}
            </div>
          </button>
        );
      })}
    </div>
  );
};
