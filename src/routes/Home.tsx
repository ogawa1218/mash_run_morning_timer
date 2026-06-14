import { useMemo } from 'react';
import { Flame, MoonStar, Sunrise, History as HistoryIcon, Settings as SettingsIcon } from 'lucide-react';
import { ScreenShell } from '../components/ScreenShell';
import { BigButton } from '../components/BigButton';
import { useAppData } from '../stores/useAppData';
import { dayKey } from '../lib/date';
import { unlockAudio } from '../lib/audio';
import type { NavigateFn } from '../hooks/useScreen';

interface Props {
  navigate: NavigateFn;
  now: number;
}

export const Home = ({ navigate, now }: Props) => {
  const { state, dispatch } = useAppData();
  const today = dayKey(new Date(now), state.settings.dayBoundaryHour);

  const pendingDeclaration = useMemo(
    () =>
      state.declarations.find(
        (d) => d.forDate === today && d.status !== 'COMPLETED',
      ),
    [state.declarations, today],
  );

  const completedToday = useMemo(
    () =>
      state.sessions.some(
        (s) => s.date === today && s.completedSets >= 1,
      ),
    [state.sessions, today],
  );

  const handleStart = () => {
    unlockAudio();
    if (pendingDeclaration && pendingDeclaration.status === 'PENDING') {
      dispatch({
        type: 'CONFIRM_DECLARATION_MORNING',
        id: pendingDeclaration.id,
      });
    }
    navigate('morning');
  };

  return (
    <ScreenShell gradient="calm">
      <div className="flex-1 flex flex-col">
        <div className="pt-6 pb-3">
          <h1 className="text-sm font-medium text-relax-orange-700 uppercase tracking-widest">
            おめざめランニング
          </h1>
          <p className="text-xs text-warm-gray-400 mt-1">{today}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 my-4">
          <StatCard
            icon={<Flame className="w-5 h-5" />}
            label="連続記録"
            value={`${state.streak.currentStreak} 日`}
          />
          <StatCard
            icon={<Sunrise className="w-5 h-5" />}
            label="最長記録"
            value={`${state.streak.longestStreak} 日`}
          />
        </div>

        {pendingDeclaration && !completedToday && (
          <div className="bg-relax-orange-100/80 border border-relax-orange-200 rounded-2xl p-4 mb-4">
            <div className="text-xs text-relax-orange-700 mb-1 flex items-center gap-1">
              <MoonStar className="w-4 h-4" />
              昨夜の宣言
            </div>
            <div className="text-base text-warm-gray-900">
              {pendingDeclaration.wakeTime} に起きて、ご褒美は
              <span className="font-medium"> {pendingDeclaration.rewardText || '—'}</span>
            </div>
          </div>
        )}

        {completedToday && (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-4 mb-4">
            <div className="text-sm text-green-700">今日のランは完了 🎉 おつかれさま！</div>
          </div>
        )}

        {!pendingDeclaration && !completedToday && (
          <div className="bg-white/70 border border-warm-gray-100 rounded-2xl p-4 mb-4">
            <div className="text-sm text-warm-gray-600">
              今夜、明日の宣言をしませんか？前夜の一言が朝の起爆剤。
            </div>
          </div>
        )}

        <div className="flex-1 flex flex-col items-center justify-center min-h-[40vh]">
          {completedToday ? (
            <BigButton
              variant="secondary"
              size="lg"
              icon={<HistoryIcon className="w-6 h-6" />}
              onClick={() => navigate('history')}
            >
              履歴を見る
            </BigButton>
          ) : (
            <BigButton
              variant="primary"
              size="lg"
              icon={<Sunrise className="w-7 h-7" />}
              onClick={handleStart}
            >
              いま起きた
            </BigButton>
          )}
          <button
            className="mt-4 text-sm text-relax-orange-700 underline-offset-4 hover:underline"
            onClick={() => {
              unlockAudio();
              navigate('run');
            }}
          >
            起床スキップしてランへ
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-4">
          <NavTile
            label="宣言"
            icon={<MoonStar className="w-5 h-5" />}
            onClick={() => navigate('declare')}
          />
          <NavTile
            label="履歴"
            icon={<HistoryIcon className="w-5 h-5" />}
            onClick={() => navigate('history')}
          />
          <NavTile
            label="設定"
            icon={<SettingsIcon className="w-5 h-5" />}
            onClick={() => navigate('settings')}
          />
        </div>
      </div>
    </ScreenShell>
  );
};

const StatCard = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) => (
  <div className="bg-white/70 border border-warm-gray-100 rounded-2xl p-4">
    <div className="flex items-center gap-2 text-xs text-warm-gray-500">
      {icon}
      {label}
    </div>
    <div className="text-2xl font-medium text-relax-orange-700 mt-1">
      {value}
    </div>
  </div>
);

const NavTile = ({
  label,
  icon,
  onClick,
}: {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    className="flex flex-col items-center justify-center gap-1 py-4 rounded-2xl bg-white/70 border border-warm-gray-100 hover:bg-relax-orange-50 active:scale-95 transition"
  >
    <span className="text-relax-orange-600">{icon}</span>
    <span className="text-xs text-warm-gray-700">{label}</span>
  </button>
);
