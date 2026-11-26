import { MotionConfig } from 'framer-motion';
import { useEffect } from 'react';
import { useGame, useSession } from './store/game';
import { useUI } from './store/ui';
import { Toasts } from './ui/kit';
import { Welcome } from './screens/Welcome';
import { Setup } from './screens/Setup';
import { GameSession } from './screens/GameSession';
import { Final } from './screens/Final';
import type { View } from './store/game';

const VIEWS: View[] = ['inicio', 'nueva', 'partida', 'resultado'];

export function App() {
  const view = useGame(g => g.view);
  const go = useGame(g => g.go);
  const s = useSession();
  const setViewStep = useUI(u => u.setViewStep);

  // La vista visible se refleja en el #hash para poder volver con el navegador.
  useEffect(() => {
    const want = '#' + view;
    if (location.hash !== want) { try { history.replaceState(null, '', want); } catch { /* sin historial */ } }
  }, [view]);
  useEffect(() => {
    const onHash = () => {
      const v = location.hash.slice(1) as View;
      if (VIEWS.includes(v) && v !== useGame.getState().view) {
        if ((v === 'partida' || v === 'resultado') && !useGame.getState().currentId) return;
        go(v);
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => { setViewStep(null); window.scrollTo({ top: 0 }); }, [view, s?.id]);

  let screen: JSX.Element;
  if (view === 'nueva') screen = <Setup />;
  else if (view === 'partida' && s) screen = s.finishedAt ? <Final s={s} /> : <GameSession s={s} />;
  else if (view === 'resultado' && s) screen = s.finishedAt ? <Final s={s} /> : <GameSession s={s} />;
  else screen = <Welcome />;

  return (
    <MotionConfig reducedMotion="user">
      {screen}
      <Toasts />
    </MotionConfig>
  );
}
