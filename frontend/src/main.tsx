import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AppProvider } from './lib/AppContext';
import './index.css';

// Note: React.StrictMode is intentionally not used. Its double-mount in development
// would cancel and restart the automatic voice warning.
createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <AppProvider>
      <App />
    </AppProvider>
  </BrowserRouter>,
);
