export type ISODate = string;
export type ISODateTime = string;

export interface IntervalPreset {
  id: string;
  name: string;
  runSec: number;
  walkSec: number;
  sets: number;
  warmupSec: number;
  cooldownSec: number;
}

export interface Settings {
  defaultWakeTime: string;
  wakeDurationSec: number;
  prepDurationSec: number;
  voiceEnabled: boolean;
  beepVolume: number;
  defaultIntervalId: string;
  intervalPresets: IntervalPreset[];
  dayBoundaryHour: number;
  restDays?: number[];
}

export type DeclarationStatus =
  | 'PENDING'
  | 'CONFIRMED_MORNING'
  | 'COMPLETED'
  | 'MISSED';

export interface Declaration {
  id: string;
  forDate: ISODate;
  createdAt: ISODateTime;
  wakeTime: string;
  intervalPresetId: string;
  rewardText: string;
  note?: string;
  status: DeclarationStatus;
}

export interface RunSession {
  id: string;
  date: ISODate;
  startedAt: ISODateTime;
  endedAt: ISODateTime;
  preset: IntervalPreset;
  completedSets: number;
  totalActiveSec: number;
  completed: boolean;
  declarationId?: string;
  comment?: string;
  emoji?: string;
}

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate?: ISODate;
}

export interface DevState {
  devMode: boolean;
  speedMultiplier: number;
  fakeNowOffsetMs: number;
}

export interface AppData {
  schemaVersion: 1;
  settings: Settings;
  declarations: Declaration[];
  sessions: RunSession[];
  streak: StreakState;
  dev: DevState;
}

export const DEFAULT_INTERVAL_PRESETS: IntervalPreset[] = [
  {
    id: 'gentle',
    name: 'やさしい 1:1',
    runSec: 60,
    walkSec: 60,
    sets: 6,
    warmupSec: 60,
    cooldownSec: 60,
  },
  {
    id: 'standard',
    name: '標準 2:1',
    runSec: 120,
    walkSec: 60,
    sets: 6,
    warmupSec: 60,
    cooldownSec: 60,
  },
  {
    id: 'strong',
    name: '強め 3:1',
    runSec: 180,
    walkSec: 60,
    sets: 5,
    warmupSec: 60,
    cooldownSec: 60,
  },
];

export const DEFAULT_SETTINGS: Settings = {
  defaultWakeTime: '06:00',
  wakeDurationSec: 60,
  prepDurationSec: 600,
  voiceEnabled: true,
  beepVolume: 0.6,
  defaultIntervalId: 'gentle',
  intervalPresets: DEFAULT_INTERVAL_PRESETS,
  dayBoundaryHour: 4,
};

export const DEFAULT_APP_DATA: AppData = {
  schemaVersion: 1,
  settings: DEFAULT_SETTINGS,
  declarations: [],
  sessions: [],
  streak: { currentStreak: 0, longestStreak: 0 },
  dev: { devMode: false, speedMultiplier: 1, fakeNowOffsetMs: 0 },
};
