import { Component, type ErrorInfo, type ReactNode } from 'react';
import { BrandLogo } from './BrandLogo';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

function isChunkLoadError(error: unknown): boolean {
  const msg = error instanceof Error ? `${error.name} ${error.message}` : String(error || '');
  return /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk|ChunkLoadError/i.test(
    msg,
  );
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[NASJ ErrorBoundary]', error, info.componentStack);
    // Seamlessly reload once when a stale JS chunk fails after a fresh deployment
    if (typeof window !== 'undefined' && isChunkLoadError(error)) {
      try {
        const key = 'nasj-chunk-reloaded-v1';
        if (!window.sessionStorage.getItem(key)) {
          window.sessionStorage.setItem(key, '1');
          window.location.reload();
        }
      } catch {
        /* ignore */
      }
    }
  }

  private handleReload = () => {
    try {
      window.sessionStorage.removeItem('nasj-chunk-reloaded-v1');
    } catch {
      /* ignore */
    }
    window.location.reload();
  };

  private handleResetHome = () => {
    try {
      window.sessionStorage.removeItem('nasj-chunk-reloaded-v1');
    } catch {
      /* ignore */
    }
    window.location.href = '/';
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <main
        dir="rtl"
        style={{
          minHeight: '100svh',
          display: 'grid',
          placeItems: 'center',
          padding: '32px 20px',
          background: '#F8F4EC',
          color: '#182437',
          textAlign: 'center',
          fontFamily: "'Cairo', 'Tajawal', system-ui, sans-serif",
        }}
      >
        <div
          style={{
            maxWidth: 420,
            width: '100%',
            background: '#FFFDF9',
            border: '1px solid #D9C7B0',
            borderRadius: 24,
            padding: '32px 24px',
            boxShadow: '0 18px 42px -22px rgba(24, 36, 55, 0.2)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
            <BrandLogo size="md" tone="dark" />
          </div>
          <h1 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8, color: '#182437' }}>
            حدث تحديث سريع في الصفحة
          </h1>
          <p style={{ fontSize: 13.5, lineHeight: 1.7, marginBottom: 22, color: '#5A6475' }}>
            اضغط على الزر بالأسفل لإعادة تحميل نَسج بأحدث نسخة فورًا.
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={this.handleReload}
              style={{
                padding: '10px 22px',
                borderRadius: 12,
                background: '#C45116',
                color: '#F8F4EC',
                border: '1px solid #F28C45',
                fontWeight: 700,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              إعادة تحميل الصفحة
            </button>
            <button
              type="button"
              onClick={this.handleResetHome}
              style={{
                padding: '10px 20px',
                borderRadius: 12,
                background: '#FFFDF9',
                border: '1px solid #D9C7B0',
                color: '#182437',
                fontWeight: 700,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              العودة للصفحة الرئيسية
            </button>
          </div>
        </div>
      </main>
    );
  }
}
