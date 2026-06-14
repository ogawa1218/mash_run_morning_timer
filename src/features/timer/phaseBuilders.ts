import type { IntervalPreset } from '../../lib/types';

export type PhaseKind =
  | 'WAKE'
  | 'PREP'
  | 'WARMUP'
  | 'RUN'
  | 'WALK'
  | 'COOLDOWN'
  | 'DONE';

export interface PhaseSpec {
  id: string;
  kind: PhaseKind;
  durationSec: number;
  label: string;
  setIndex?: number;
  totalSets?: number;
}

export const buildMorningPhases = (
  wakeDurationSec: number,
  prepDurationSec: number,
): PhaseSpec[] => [
  {
    id: 'wake',
    kind: 'WAKE',
    durationSec: wakeDurationSec,
    label: 'おはようございます',
  },
  {
    id: 'prep',
    kind: 'PREP',
    durationSec: prepDurationSec,
    label: '出発の準備',
  },
  { id: 'done', kind: 'DONE', durationSec: 0, label: '出発！' },
];

export const buildIntervalPhases = (preset: IntervalPreset): PhaseSpec[] => {
  const phases: PhaseSpec[] = [];
  if (preset.warmupSec > 0) {
    phases.push({
      id: 'warmup',
      kind: 'WARMUP',
      durationSec: preset.warmupSec,
      label: 'ウォームアップ',
    });
  }
  for (let i = 0; i < preset.sets; i++) {
    phases.push({
      id: `run-${i}`,
      kind: 'RUN',
      durationSec: preset.runSec,
      label: '走る',
      setIndex: i + 1,
      totalSets: preset.sets,
    });
    const isLast = i === preset.sets - 1;
    if (!isLast) {
      phases.push({
        id: `walk-${i}`,
        kind: 'WALK',
        durationSec: preset.walkSec,
        label: '歩く',
        setIndex: i + 1,
        totalSets: preset.sets,
      });
    }
  }
  if (preset.cooldownSec > 0) {
    phases.push({
      id: 'cooldown',
      kind: 'COOLDOWN',
      durationSec: preset.cooldownSec,
      label: 'クールダウン',
    });
  }
  phases.push({ id: 'done', kind: 'DONE', durationSec: 0, label: 'お疲れさま' });
  return phases;
};

export const totalDurationSec = (phases: PhaseSpec[]): number =>
  phases.reduce((a, p) => a + p.durationSec, 0);

export const phaseKindLabel = (k: PhaseKind): string => {
  switch (k) {
    case 'WAKE':
      return '起床';
    case 'PREP':
      return '準備';
    case 'WARMUP':
      return 'ウォームアップ';
    case 'RUN':
      return '走る';
    case 'WALK':
      return '歩く';
    case 'COOLDOWN':
      return 'クールダウン';
    case 'DONE':
      return '完了';
  }
};
