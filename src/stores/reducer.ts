import type {
  AppData,
  Declaration,
  IntervalPreset,
  RunSession,
  Settings,
} from '../lib/types';
import { computeStreak } from '../features/streak/compute';

export type Action =
  | { type: 'ADD_DECLARATION'; declaration: Declaration }
  | { type: 'UPDATE_DECLARATION'; id: string; patch: Partial<Declaration> }
  | { type: 'CONFIRM_DECLARATION_MORNING'; id: string }
  | { type: 'COMPLETE_RUN'; session: RunSession }
  | { type: 'UPDATE_SESSION'; id: string; patch: Partial<RunSession> }
  | { type: 'UPDATE_SETTINGS'; patch: Partial<Settings> }
  | { type: 'UPSERT_PRESET'; preset: IntervalPreset }
  | { type: 'DELETE_PRESET'; id: string }
  | { type: 'RECOMPUTE_STREAK'; today: string }
  | { type: 'SET_DEV'; patch: Partial<AppData['dev']> }
  | { type: 'SEED_SAMPLE_DATA'; sessions: RunSession[] }
  | { type: 'HYDRATE'; data: AppData }
  | { type: 'RESET_ALL'; defaults: AppData };

export const reducer = (state: AppData, action: Action): AppData => {
  switch (action.type) {
    case 'HYDRATE':
      return action.data;

    case 'RESET_ALL':
      return action.defaults;

    case 'ADD_DECLARATION':
      return {
        ...state,
        declarations: [...state.declarations, action.declaration].slice(-180),
      };

    case 'UPDATE_DECLARATION':
      return {
        ...state,
        declarations: state.declarations.map((d) =>
          d.id === action.id ? { ...d, ...action.patch } : d,
        ),
      };

    case 'CONFIRM_DECLARATION_MORNING':
      return {
        ...state,
        declarations: state.declarations.map((d) =>
          d.id === action.id ? { ...d, status: 'CONFIRMED_MORNING' } : d,
        ),
      };

    case 'COMPLETE_RUN': {
      const sessions = [...state.sessions, action.session];
      const declarations = action.session.declarationId
        ? state.declarations.map((d) =>
            d.id === action.session.declarationId
              ? { ...d, status: 'COMPLETED' as const }
              : d,
          )
        : state.declarations;
      const streak = computeStreak(sessions, state.settings.dayBoundaryHour);
      return { ...state, sessions, declarations, streak };
    }

    case 'UPDATE_SESSION':
      return {
        ...state,
        sessions: state.sessions.map((s) =>
          s.id === action.id ? { ...s, ...action.patch } : s,
        ),
      };

    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.patch },
      };

    case 'UPSERT_PRESET': {
      const exists = state.settings.intervalPresets.some(
        (p) => p.id === action.preset.id,
      );
      const intervalPresets = exists
        ? state.settings.intervalPresets.map((p) =>
            p.id === action.preset.id ? action.preset : p,
          )
        : [...state.settings.intervalPresets, action.preset];
      return {
        ...state,
        settings: { ...state.settings, intervalPresets },
      };
    }

    case 'DELETE_PRESET': {
      const intervalPresets = state.settings.intervalPresets.filter(
        (p) => p.id !== action.id,
      );
      const defaultIntervalId =
        state.settings.defaultIntervalId === action.id
          ? intervalPresets[0]?.id ?? state.settings.defaultIntervalId
          : state.settings.defaultIntervalId;
      return {
        ...state,
        settings: { ...state.settings, intervalPresets, defaultIntervalId },
      };
    }

    case 'RECOMPUTE_STREAK':
      return {
        ...state,
        streak: computeStreak(state.sessions, state.settings.dayBoundaryHour),
      };

    case 'SET_DEV':
      return { ...state, dev: { ...state.dev, ...action.patch } };

    case 'SEED_SAMPLE_DATA': {
      const sessions = [...state.sessions, ...action.sessions];
      const streak = computeStreak(sessions, state.settings.dayBoundaryHour);
      return { ...state, sessions, streak };
    }

    default:
      return state;
  }
};
