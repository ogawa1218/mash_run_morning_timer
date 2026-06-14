import { DEFAULT_APP_DATA, DEFAULT_SETTINGS } from '../lib/types';
import type { AppData } from '../lib/types';

const STORAGE_KEY = 'morning-run/v1';

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const migrate = (raw: unknown): AppData => {
  if (!isObject(raw)) return DEFAULT_APP_DATA;

  const settings = isObject(raw.settings)
    ? { ...DEFAULT_SETTINGS, ...raw.settings }
    : DEFAULT_SETTINGS;

  const declarations = Array.isArray(raw.declarations) ? raw.declarations : [];
  const sessions = Array.isArray(raw.sessions) ? raw.sessions : [];
  const streak = isObject(raw.streak)
    ? {
        currentStreak: Number(raw.streak.currentStreak) || 0,
        longestStreak: Number(raw.streak.longestStreak) || 0,
        lastCompletedDate:
          typeof raw.streak.lastCompletedDate === 'string'
            ? raw.streak.lastCompletedDate
            : undefined,
      }
    : DEFAULT_APP_DATA.streak;

  const dev = isObject(raw.dev)
    ? {
        devMode: !!raw.dev.devMode,
        speedMultiplier: Number(raw.dev.speedMultiplier) || 1,
        fakeNowOffsetMs: Number(raw.dev.fakeNowOffsetMs) || 0,
      }
    : DEFAULT_APP_DATA.dev;

  return {
    schemaVersion: 1,
    settings,
    declarations,
    sessions,
    streak,
    dev,
  };
};

export const loadAppData = (): AppData => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_APP_DATA;
    return migrate(JSON.parse(raw));
  } catch (err) {
    console.error('Failed to load app data, backing up and resetting', err);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        localStorage.setItem(`${STORAGE_KEY}.bak.${Date.now()}`, raw);
      }
    } catch {
      // ignore
    }
    return DEFAULT_APP_DATA;
  }
};

export const saveAppData = (data: AppData): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to save app data', err);
  }
};

export const resetAppData = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
};
