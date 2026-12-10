import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { STUDIO } from '../data/studio';

export function NotFoundPage() {
  return (
    <main className="p404">
      <video className="p404__film" src="/404.webm" autoPlay loop muted playsInline preload="auto" aria-hidden="true" />
      <div className="p404__shade" aria-hidden="true" />

      <header className="p404__top">
        <Link to="/" className="ft__logo p404__logo" aria-label="VRYKS home">
          VRYKS
        </Link>
      </header>

      <motion.section className="p404__body" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
        <p className="p404__code">404</p>
        <h1 className="p404__title">
          This page didn&rsquo;t make <em>the cut.</em>
        </h1>
        <p className="p404__line">Everything else did.</p>
        <Link to="/" className="p404__home">
          Back to home
        </Link>
      </motion.section>

      <footer className="p404__foot">
        <a href={`mailto:${STUDIO.email}`}>
          {STUDIO.email}
        </a>
      </footer>
    </main>
  );
}

export default NotFoundPage;
