import { useMemo, useState } from 'react';
import { Home as HomeIcon, Save } from 'lucide-react';
import { ScreenShell } from '../components/ScreenShell';
import { BigButton } from '../components/BigButton';
import { useAppData } from '../stores/useAppData';
import { formatHMS } from '../lib/date';
import type { NavigateFn } from '../hooks/useScreen';

interface Props {
  navigate: NavigateFn;
  payload?: Record<string, unknown>;
}

const EMOJIS = ['🏃‍♀️', '🌅', '💪', '☀️', '🥲', '🍩'];

export const Summary = ({ navigate, payload }: Props) => {
  const { state, dispatch } = useAppData();
  const sessionId =
    (payload?.sessionId as string | undefined) ??
    state.sessions[state.sessions.length - 1]?.id;

  const session = useMemo(
    () => state.sessions.find((s) => s.id === sessionId),
    [state.sessions, sessionId],
  );

  const [emoji, setEmoji] = useState(session?.emoji ?? '');
  const [comment, setComment] = useState(session?.comment ?? '');

  if (!session) {
    return (
      <ScreenShell title="ラン記録" onBack={() => navigate('home')}>
        <div className="flex-1 flex items-center justify-center text-warm-gray-500">
          記録が見つかりません
        </div>
      </ScreenShell>
    );
  }

  const saveAndHome = () => {
    dispatch({
      type: 'UPDATE_SESSION',
      id: session.id,
      patch: {
        emoji: emoji || undefined,
        comment: comment || undefined,
      },
    });
    navigate('home');
  };

  return (
    <ScreenShell title="今日のラン" onBack={() => navigate('home')} gradient="calm">
      <div className="flex flex-col gap-6 pb-8">
        <div className="bg-white rounded-3xl p-6 border border-warm-gray-100 shadow-sm">
          <div className="text-sm text-warm-gray-500">{session.date}</div>
          <div className="text-3xl font-medium text-relax-orange-700 mt-1">
            {session.completed ? '完走 🎉' : '途中まで'}
          </div>
          <div className="grid grid-cols-3 gap-3 mt-4 text-center">
            <Stat label="セット" value={`${session.completedSets} / ${session.preset.sets}`} />
            <Stat label="経過" value={formatHMS(session.totalActiveSec)} />
            <Stat label="メニュー" value={session.preset.name.split(' ')[0]} />
          </div>
        </div>

        <section>
          <h2 className="text-sm text-warm-gray-500 mb-2">今日のひとこと</h2>
          <div className="flex gap-2 flex-wrap mb-3">
            {EMOJIS.map((e) => (
              <button
                key={e}
                onClick={() => setEmoji(emoji === e ? '' : e)}
                className={`w-12 h-12 rounded-full text-2xl flex items-center justify-center transition active:scale-95 ${
                  emoji === e
                    ? 'bg-relax-orange-500 ring-2 ring-relax-orange-700'
                    : 'bg-white border border-warm-gray-100'
                }`}
              >
                {e}
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            placeholder="ご褒美の感想・気持ちを残そう"
            className="w-full px-4 py-3 rounded-2xl border border-warm-gray-100 bg-white/80 focus:outline-none focus:ring-2 focus:ring-relax-orange-300"
          />
        </section>

        <div className="flex gap-3 justify-center">
          <BigButton
            variant="primary"
            size="md"
            icon={<Save className="w-5 h-5" />}
            onClick={saveAndHome}
          >
            保存してホームへ
          </BigButton>
          <BigButton
            variant="ghost"
            size="md"
            icon={<HomeIcon className="w-5 h-5" />}
            onClick={() => navigate('home')}
          >
            保存せず戻る
          </BigButton>
        </div>
      </div>
    </ScreenShell>
  );
};

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className="bg-warm-gray-50 rounded-xl py-3">
    <div className="text-[10px] text-warm-gray-500">{label}</div>
    <div className="text-base font-medium text-warm-gray-900 mt-0.5">{value}</div>
  </div>
);
