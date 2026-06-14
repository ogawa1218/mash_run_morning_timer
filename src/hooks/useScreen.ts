import { useCallback, useEffect, useState } from 'react';

export type Screen =
  | 'home'
  | 'declare'
  | 'morning'
  | 'run'
  | 'summary'
  | 'history'
  | 'settings';

interface ScreenState {
  screen: Screen;
  payload?: Record<string, unknown>;
}

const ALL_SCREENS: Screen[] = [
  'home',
  'declare',
  'morning',
  'run',
  'summary',
  'history',
  'settings',
];

const initial = (): ScreenState => {
  const hash = window.location.hash.replace(/^#\/?/, '');
  const seg = (hash || 'home') as Screen;
  return { screen: ALL_SCREENS.includes(seg) ? seg : 'home' };
};

export const useScreen = () => {
  const [state, setState] = useState<ScreenState>(initial);

  useEffect(() => {
    const onPop = () => setState(initial());
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('hashchange', onPop);
    };
  }, []);

  const navigate = useCallback(
    (screen: Screen, payload?: Record<string, unknown>) => {
      window.history.pushState({ screen }, '', `#/${screen}`);
      setState({ screen, payload });
    },
    [],
  );

  const replace = useCallback(
    (screen: Screen, payload?: Record<string, unknown>) => {
      window.history.replaceState({ screen }, '', `#/${screen}`);
      setState({ screen, payload });
    },
    [],
  );

  return { ...state, navigate, replace };
};

export type NavigateFn = ReturnType<typeof useScreen>['navigate'];
