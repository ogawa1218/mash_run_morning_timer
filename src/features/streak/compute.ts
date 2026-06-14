import { addDays } from '../../lib/date';
import type { ISODate, RunSession, StreakState } from '../../lib/types';

export const isAchievedDay = (sessions: RunSession[], date: ISODate): boolean =>
  sessions.some((s) => s.date === date && s.completedSets >= 1);

export const computeStreak = (
  sessions: RunSession[],
  // boundaryHour reserved for future custom rules
  _boundaryHour?: number,
): StreakState => {
  void _boundaryHour;
  if (sessions.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const achievedDates = Array.from(
    new Set(
      sessions
        .filter((s) => s.completedSets >= 1)
        .map((s) => s.date),
    ),
  ).sort();

  if (achievedDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  let longest = 1;
  let run = 1;
  for (let i = 1; i < achievedDates.length; i++) {
    if (achievedDates[i] === addDays(achievedDates[i - 1], 1)) {
      run += 1;
      longest = Math.max(longest, run);
    } else {
      run = 1;
    }
  }

  const last = achievedDates[achievedDates.length - 1];
  let current = 1;
  for (let i = achievedDates.length - 2; i >= 0; i--) {
    if (achievedDates[i] === addDays(achievedDates[i + 1], -1)) {
      current += 1;
    } else {
      break;
    }
  }

  return {
    currentStreak: current,
    longestStreak: Math.max(longest, current),
    lastCompletedDate: last,
  };
};

export const sessionsByDate = (
  sessions: RunSession[],
): Map<ISODate, RunSession[]> => {
  const map = new Map<ISODate, RunSession[]>();
  for (const s of sessions) {
    const list = map.get(s.date) ?? [];
    list.push(s);
    map.set(s.date, list);
  }
  return map;
};

export const dayIntensity = (sessions: RunSession[]): number => {
  if (sessions.length === 0) return 0;
  const sets = sessions.reduce((a, s) => a + s.completedSets, 0);
  if (sets >= 9) return 4;
  if (sets >= 7) return 3;
  if (sets >= 5) return 2;
  if (sets >= 3) return 1;
  return 1;
};
