import { useEffect, type ReactNode } from 'react';
import { STUDIO } from '../data/studio';
import './pages.css';

interface Props {
  title: string;
  description: string;
  path: string;
  children: ReactNode;
}

/** The plain pages beside the film: a header home, the content, and the legal links. */
export function PageShell({ title, description, path, children }: Props) {
  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', `https://vryks.com${path}`);
  }, [title, description, path]);

  return (
    <div className="vpg">
      <header className="vpg__top">
        <a href="/" className="ft__logo" aria-label="VRYKS home">
          VRYKS
        </a>
        <a href="/" className="vpg__back">
          Back to home
        </a>
      </header>
      <main className="vpg__main">{children}</main>
      <footer className="vpg__foot">
        <span>
          © {STUDIO.founded} {STUDIO.legal}
        </span>
        <a href="/brand-audit">Free Brand Audit</a>
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
        <a href={`mailto:${STUDIO.email}`}>{STUDIO.email}</a>
      </footer>
    </div>
  );
}
