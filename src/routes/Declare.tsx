import { useState } from 'react';
import { Moon, Save } from 'lucide-react';
import { ScreenShell } from '../components/ScreenShell';
import { BigButton } from '../components/BigButton';
import { RewardChips } from '../features/declaration/RewardChips';
import { IntervalPresetPicker } from '../features/run/IntervalPresetPicker';
import { useAppData } from '../stores/useAppData';
import { addDays, dayKey } from '../lib/date';
import { newId } from '../lib/id';
import type { NavigateFn } from '../hooks/useScreen';

interface Props {
  navigate: NavigateFn;
  now: number;
}

export const Declare = ({ navigate, now }: Props) => {
  const { state, dispatch } = useAppData();
  const today = dayKey(new Date(now), state.settings.dayBoundaryHour);
  const tomorrow = addDays(today, 1);

  const [wakeTime, setWakeTime] = useState(state.settings.defaultWakeTime);
  const [intervalId, setIntervalId] = useState(state.settings.defaultIntervalId);
  const [reward, setReward] = useState('☕ ラテ');
  const [note, setNote] = useState('');

  const handleSubmit = () => {
    dispatch({
      type: 'ADD_DECLARATION',
      declaration: {
        id: newId(),
        forDate: tomorrow,
        createdAt: new Date(now).toISOString(),
        wakeTime,
        intervalPresetId: intervalId,
        rewardText: reward,
        note: note || undefined,
        status: 'PENDING',
      },
    });
    navigate('home');
  };

  return (
    <ScreenShell title="今夜の宣言" onBack={() => navigate('home')} gradient="plain">
      <div className="flex flex-col gap-6 pb-8">
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-warm-gray-100">
          <div className="flex items-center gap-2 text-sm text-warm-gray-500 mb-3">
            <Moon className="w-4 h-4" />
            明日 {tomorrow} に走る
          </div>

          <label className="text-xs text-warm-gray-500 block">起床時刻</label>
          <input
            type="time"
            value={wakeTime}
            onChange={(e) => setWakeTime(e.target.value)}
            className="text-3xl font-light tabular-nums bg-transparent w-full focus:outline-none mt-1"
          />
        </div>

        <section>
          <h2 className="text-sm text-warm-gray-500 mb-2">インターバル</h2>
          <IntervalPresetPicker
            presets={state.settings.intervalPresets}
            value={intervalId}
            onChange={setIntervalId}
          />
        </section>

        <section>
          <h2 className="text-sm text-warm-gray-500 mb-2">朝のご褒美</h2>
          <RewardChips value={reward} onChange={setReward} />
        </section>

        <section>
          <h2 className="text-sm text-warm-gray-500 mb-2">ひとこと（任意）</h2>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            placeholder="例：先週の自分よりちょっと長く走る"
            className="w-full px-4 py-3 rounded-2xl border border-warm-gray-100 bg-white/80 focus:outline-none focus:ring-2 focus:ring-relax-orange-300"
          />
        </section>

        <BigButton
          variant="primary"
          size="md"
          icon={<Save className="w-5 h-5" />}
          onClick={handleSubmit}
        >
          宣言する
        </BigButton>
      </div>
    </ScreenShell>
  );
};
