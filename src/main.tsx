import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LangProvider } from './i18n';
import { LiveConfigProvider } from './liveConfig';
import { StudioLangProvider } from './studioI18n';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <StudioLangProvider>
        <LiveConfigProvider>
          <LangProvider>
            <App />
          </LangProvider>
        </LiveConfigProvider>
      </StudioLangProvider>
    </ErrorBoundary>
  </StrictMode>,
);
