import { useEffect, useReducer, useRef } from 'react';
import type { ReactNode } from 'react';
import { loadAppData, saveAppData } from './persist';
import { reducer } from './reducer';
import { AppDataContext } from './appDataContext';

export const AppDataProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, undefined, () => loadAppData());
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    saveAppData(state);
  }, [state]);

  return (
    <AppDataContext.Provider value={{ state, dispatch }}>
      {children}
    </AppDataContext.Provider>
  );
};

