import { useState } from 'react';
import { Volume2, FlaskConical, Trash2 } from 'lucide-react';
import { ScreenShell } from '../components/ScreenShell';
import { BigButton } from '../components/BigButton';
import { useAppData } from '../stores/useAppData';
import { DEFAULT_APP_DATA, DEFAULT_INTERVAL_PRESETS } from '../lib/types';
import { unlockAudio, playBeep, playChime } from '../lib/audio';
import { speak } from '../lib/sound';
import { newId } from '../lib/id';
import { addDays, dayKey } from '../lib/date';
import type { RunSession } from '../lib/types';
import type { NavigateFn } from '../hooks/useScreen';

interface Props {
  navigate: NavigateFn;
  now: number;
}

export const Settings = ({ navigate, now }: Props) => {
  const { state, dispatch } = useAppData();
  const s = state.settings;
  const [showDev, setShowDev] = useState(state.dev.devMode);

  const testAudio = () => {
    unlockAudio();
    playBeep({ volume: s.beepVolume });
    setTimeout(() => playChime(s.beepVolume), 350);
    setTimeout(() => speak('テストです。よろしくお願いします'), 1200);
  };

  const resetAll = () => {
    if (confirm('全データを削除します。よろしいですか？')) {
      dispatch({ type: 'RESET_ALL', defaults: { ...DEFAULT_APP_DATA } });
      navigate('home');
    }
  };

  const seedSamples = () => {
    const today = dayKey(new Date(now), s.dayBoundaryHour);
    const sessions: RunSession[] = [];
    for (let i = 0; i < 30; i++) {
      if (Math.random() < 0.4) continue;
      const date = addDays(today, -i);
      const preset = DEFAULT_INTERVAL_PRESETS[i % 3];
      sessions.push({
        id: newId(),
        date,
        startedAt: new Date(now - i * 86400000).toISOString(),
        endedAt: new Date(now - i * 86400000 + 1500000).toISOString(),
        preset,
        completedSets: 1 + Math.floor(Math.random() * preset.sets),
        totalActiveSec: 600 + Math.floor(Math.random() * 1500),
        completed: Math.random() < 0.7,
        emoji: ['🏃‍♀️', '🌅', '💪', '☀️'][i % 4],
      });
    }
    dispatch({ type: 'SEED_SAMPLE_DATA', sessions });
  };

  return (
    <ScreenShell title="設定" onBack={() => navigate('home')} gradient="plain">
      <div className="flex flex-col gap-6 pb-8">
        <section className="bg-white rounded-3xl p-5 border border-warm-gray-100 shadow-sm">
          <h2 className="text-sm text-warm-gray-500 mb-3">起床→出発</h2>

          <div className="grid grid-cols-2 gap-4">
            <Field label="既定の起床時刻">
              <input
                type="time"
                value={s.defaultWakeTime}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_SETTINGS',
                    patch: { defaultWakeTime: e.target.value },
                  })
                }
                className="text-xl tabular-nums bg-warm-gray-50 rounded-xl px-3 py-2 w-full"
              />
            </Field>
            <Field label="日付境界（時）">
              <input
                type="number"
                min={0}
                max={6}
                value={s.dayBoundaryHour}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_SETTINGS',
                    patch: { dayBoundaryHour: Number(e.target.value) },
                  })
                }
                className="text-xl tabular-nums bg-warm-gray-50 rounded-xl px-3 py-2 w-full"
              />
            </Field>
            <Field label="アラーム長（秒）">
              <input
                type="number"
                min={5}
                max={300}
                value={s.wakeDurationSec}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_SETTINGS',
                    patch: { wakeDurationSec: Number(e.target.value) },
                  })
                }
                className="text-xl tabular-nums bg-warm-gray-50 rounded-xl px-3 py-2 w-full"
              />
            </Field>
            <Field label="準備時間（秒）">
              <input
                type="number"
                min={30}
                max={1800}
                value={s.prepDurationSec}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_SETTINGS',
                    patch: { prepDurationSec: Number(e.target.value) },
                  })
                }
                className="text-xl tabular-nums bg-warm-gray-50 rounded-xl px-3 py-2 w-full"
              />
            </Field>
          </div>
        </section>

        <section className="bg-white rounded-3xl p-5 border border-warm-gray-100 shadow-sm">
          <h2 className="text-sm text-warm-gray-500 mb-3">音声・ビープ</h2>
          <label className="flex items-center justify-between py-2">
            <span className="text-warm-gray-800">音声ナビ</span>
            <input
              type="checkbox"
              checked={s.voiceEnabled}
              onChange={(e) =>
                dispatch({
                  type: 'UPDATE_SETTINGS',
                  patch: { voiceEnabled: e.target.checked },
                })
              }
              className="w-5 h-5"
            />
          </label>
          <label className="block py-2">
            <span className="text-warm-gray-800 block mb-1">音量</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.1}
              value={s.beepVolume}
              onChange={(e) =>
                dispatch({
                  type: 'UPDATE_SETTINGS',
                  patch: { beepVolume: Number(e.target.value) },
                })
              }
              className="w-full"
            />
          </label>
          <BigButton variant="secondary" size="sm" icon={<Volume2 className="w-4 h-4" />} onClick={testAudio}>
            音声テスト
          </BigButton>
        </section>

        <section className="bg-white rounded-3xl p-5 border border-warm-gray-100 shadow-sm">
          <h2 className="text-sm text-warm-gray-500 mb-3">プリセット</h2>
          {s.intervalPresets.map((p) => (
            <div key={p.id} className="py-2 border-b last:border-0 border-warm-gray-100">
              <div className="text-base text-warm-gray-900">{p.name}</div>
              <div className="text-xs text-warm-gray-500">
                走 {p.runSec}秒・歩 {p.walkSec}秒・{p.sets}セット
              </div>
            </div>
          ))}
          <div className="text-xs text-warm-gray-400 mt-3">
            ※MVPでは既定プリセット固定。カスタム編集は次バージョン予定。
          </div>
        </section>

        <section className="bg-white rounded-3xl p-5 border border-warm-gray-100 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm text-warm-gray-500 flex items-center gap-1">
              <FlaskConical className="w-4 h-4" /> 開発者
            </h2>
            <input
              type="checkbox"
              checked={showDev}
              onChange={(e) => {
                setShowDev(e.target.checked);
                dispatch({
                  type: 'SET_DEV',
                  patch: { devMode: e.target.checked },
                });
              }}
              className="w-5 h-5"
            />
          </div>
          {showDev && (
            <div className="mt-3 flex flex-col gap-3">
              <label className="block">
                <span className="text-warm-gray-800 block mb-1">
                  秒の速度倍率: {state.dev.speedMultiplier}x
                </span>
                <input
                  type="range"
                  min={1}
                  max={60}
                  step={1}
                  value={state.dev.speedMultiplier}
                  onChange={(e) =>
                    dispatch({
                      type: 'SET_DEV',
                      patch: { speedMultiplier: Number(e.target.value) },
                    })
                  }
                  className="w-full"
                />
              </label>
              <BigButton variant="secondary" size="sm" onClick={seedSamples}>
                サンプルデータ投入（30日分）
              </BigButton>
            </div>
          )}
        </section>

        <BigButton variant="danger" size="md" icon={<Trash2 className="w-4 h-4" />} onClick={resetAll}>
          全データを削除
        </BigButton>
      </div>
    </ScreenShell>
  );
};

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="block">
    <span className="text-xs text-warm-gray-500 block mb-1">{label}</span>
    {children}
  </label>
);
