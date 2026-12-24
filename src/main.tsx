import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LangProvider } from './i18n';
import { LiveConfigProvider } from './liveConfig';
import { StudioLangProvider } from './studioI18n';

// Automatically recover once if a user's open tab requests a stale lazy chunk right after a new deploy
if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    try {
      const key = 'nasj-chunk-reloaded-v1';
      if (!window.sessionStorage.getItem(key)) {
        window.sessionStorage.setItem(key, '1');
        window.location.reload();
      }
    } catch {
      window.location.reload();
    }
  });
}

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
