import { useContext } from 'react';
import type { AppData } from '../lib/types';
import { AppDataContext } from './appDataContext';
import type { Action } from './reducer';

export const useAppData = () => {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be inside AppDataProvider');
  return ctx;
};

export const useAppState = (): AppData => useAppData().state;
export const useDispatch = (): ((a: Action) => void) => useAppData().dispatch;
