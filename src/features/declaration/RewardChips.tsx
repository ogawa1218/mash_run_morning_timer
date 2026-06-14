import { useState } from 'react';
import clsx from 'clsx';

const PRESETS = [
  '☕ ラテ',
  '🥐 朝マンガ',
  '🛁 シャワー',
  '💤 二度寝5分',
  '🥤 プロテイン',
  '📱 SNS投稿',
  '🍫 チョコ',
  '🎵 推し曲',
  '🍳 朝ごはん',
  '📖 本5分',
];

interface Props {
  value: string;
  onChange: (v: string) => void;
}

export const RewardChips = ({ value, onChange }: Props) => {
  const isPreset = PRESETS.includes(value);
  const [custom, setCustom] = useState(!isPreset && value ? value : '');

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            type="button"
            key={p}
            onClick={() => {
              onChange(p);
              setCustom('');
            }}
            className={clsx(
              'px-3 py-2 rounded-full text-sm transition active:scale-95',
              value === p
                ? 'bg-relax-orange-500 text-white shadow'
                : 'bg-white text-warm-gray-700 border border-warm-gray-100 hover:border-relax-orange-300',
            )}
          >
            {p}
          </button>
        ))}
      </div>
      <input
        type="text"
        value={custom}
        placeholder="自由入力（例：朝のラジオ）"
        onChange={(e) => {
          setCustom(e.target.value);
          onChange(e.target.value);
        }}
        className="px-4 py-3 rounded-2xl border border-warm-gray-100 bg-white/80 focus:outline-none focus:ring-2 focus:ring-relax-orange-300"
      />
    </div>
  );
};
