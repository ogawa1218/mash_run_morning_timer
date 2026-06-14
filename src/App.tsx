import { AppDataProvider } from './stores/AppDataContext';
import { useScreen } from './hooks/useScreen';
import { useNow } from './hooks/useNow';
import { Home } from './routes/Home';
import { Declare } from './routes/Declare';
import { MorningFlow } from './routes/MorningFlow';
import { Run } from './routes/Run';
import { Summary } from './routes/Summary';
import { History } from './routes/History';
import { Settings } from './routes/Settings';

const Router = () => {
  const { screen, payload, navigate } = useScreen();
  const now = useNow(1000);

  switch (screen) {
    case 'declare':
      return <Declare navigate={navigate} now={now} />;
    case 'morning':
      return <MorningFlow navigate={navigate} />;
    case 'run':
      return <Run navigate={navigate} now={now} />;
    case 'summary':
      return <Summary navigate={navigate} payload={payload} />;
    case 'history':
      return <History navigate={navigate} now={now} />;
    case 'settings':
      return <Settings navigate={navigate} now={now} />;
    case 'home':
    default:
      return <Home navigate={navigate} now={now} />;
  }
};

function App() {
  return (
    <AppDataProvider>
      <Router />
    </AppDataProvider>
  );
}

export default App;
