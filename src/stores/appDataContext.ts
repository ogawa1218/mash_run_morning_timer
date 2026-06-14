import { createContext } from 'react';
import type { AppData } from '../lib/types';
import type { Action } from './reducer';

export interface AppDataCtx {
  state: AppData;
  dispatch: (action: Action) => void;
}

export const AppDataContext = createContext<AppDataCtx | null>(null);
