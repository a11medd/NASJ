import { Component, type ErrorInfo, type ReactNode } from 'react';
import { LINKS, whatsappUrl } from '../config';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <main
        style={{
          minHeight: '100svh',
          display: 'grid',
          placeItems: 'center',
          padding: '32px 20px',
          background: '#f8faf7',
          color: '#2D3A2E',
          textAlign: 'center',
          fontFamily: '"Cormorant Garamond", Georgia, serif',
        }}
      >
        <div style={{ maxWidth: 420 }}>
          <h1 style={{ fontSize: 32, marginBottom: 12 }}>Ahmed &amp; Aya</h1>
          <p style={{ fontSize: 18, marginBottom: 20 }}>
            Please refresh the page to open your invitation.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <a
              href={LINKS.maps}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: '10px 20px',
                borderRadius: 999,
                background: '#2D3A2E',
                color: '#ffffff',
                textDecoration: 'none',
                fontSize: 14,
              }}
            >
              Venue Location
            </a>
            <a
              href={whatsappUrl('Hi Ahmed & Aya! Count me in for your wedding on January 27, 2027! ❤️')}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: '10px 20px',
                borderRadius: 999,
                border: '1px solid #2D3A2E',
                color: '#2D3A2E',
                textDecoration: 'none',
                fontSize: 14,
              }}
            >
              RSVP via WhatsApp
            </a>
          </div>
        </div>
      </main>
    );
  }
}
