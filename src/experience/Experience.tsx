import { lazy, Suspense, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { startStage, jumpToScene, playhead } from './stage';
import { SCENES, TRACK_HEIGHT_VH, sceneById, type SceneId } from './scenes';
import { SceneSlot } from './SceneSlot';
import { TransitionLayer } from './TransitionLayer';
import { BrandMark } from '../components/BrandMark';
import { NotchNav } from '../components/NotchNav';
import { MobileNav } from '../components/MobileNav';
import { ScrollCounter } from '../components/ScrollCounter';
import { Preloader } from '../components/Preloader';
import { ChapterMark } from '../components/ChapterMark';
import { useBooking } from '../lib/booking';
import { HeroScene } from '../scenes/Hero';
import { EnterStudioScene } from '../scenes/EnterStudio';
type SceneComponent = ComponentType<{ scrollProgress?: number }>;

/**
 * Everything after the studio is split out of the first bundle. The loaders
 * are kept so the chunks can be warmed in idle time once the opening plays.
 */
const LOADERS = {
  pillars: () => import('../scenes/FourPillars').then((m) => ({ default: m.FourPillarsScene as SceneComponent })),
  why: () => import('../scenes/WhyChooseUs').then((m) => ({ default: m.WhyChooseUsScene as SceneComponent })),
  diagnosis: () => import('../scenes/Diagnosis').then((m) => ({ default: m.DiagnosisScene as SceneComponent })),
  proposition: () => import('../scenes/Proposition').then((m) => ({ default: m.PropositionScene as SceneComponent })),
  session: () => import('../scenes/WorkingSession').then((m) => ({ default: m.WorkingSessionScene as SceneComponent })),
  works: () => import('../scenes/SelectedWorks').then((m) => ({ default: m.SelectedWorksScene as SceneComponent })),
  manifesto: () => import('../scenes/Manifesto').then((m) => ({ default: m.ManifestoScene as SceneComponent })),
  clients: () => import('../scenes/Clientele').then((m) => ({ default: m.ClienteleScene as SceneComponent })),
  testimonials: () => import('../scenes/Testimonials').then((m) => ({ default: m.TestimonialsScene as SceneComponent })),
  faq: () => import('../scenes/FaqTerminal').then((m) => ({ default: m.FaqScene as SceneComponent })),
  contact: () => import('../scenes/ContactFooter').then((m) => ({ default: m.ContactFooterScene as SceneComponent })),
} satisfies Partial<Record<SceneId, () => Promise<{ default: SceneComponent }>>>;

const SCENE_COMPONENTS = Object.fromEntries(Object.entries(LOADERS).map(([id, load]) => [id, lazy(load)])) as Partial<
  Record<SceneId, React.LazyExoticComponent<SceneComponent>>
>;

const loadBooking = () => import('../components/BookingDialog');
const BookingDialog = lazy(loadBooking);

function BookingHost() {
  const request = useBooking();
  return request ? (
    <Suspense fallback={null}>
      <BookingDialog {...request} />
    </Suspense>
  ) : null;
}

function warmScenes() {
  const queue: (() => Promise<unknown>)[] = [...Object.values(LOADERS), loadBooking];
  const next = () => {
    const load = queue.shift();
    if (!load) return;
    load().finally(() => (window.requestIdleCallback ?? setTimeout)(next));
  };
  next();
}

/** Renders children only while the playhead is inside [from, to]. */
function During({ from, to, children }: { from: number; to: number; children: ReactNode }) {
  const [on, setOn] = useState(() => playhead.get() >= from && playhead.get() <= to);
  useEffect(() => playhead.on('change', (g) => setOn(g >= from && g <= to)), [from, to]);
  return on ? <>{children}</> : null;
}


/** Ctrl/Cmd + number jumps between the main acts. */
const SHORTCUTS: Record<string, SceneId> = { '1': 'studio', '2': 'pillars', '3': 'why', '4': 'session', '5': 'manifesto', '6': 'contact' };

export function Experience() {
  const track = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!track.current) return;
    return startStage(track.current);
  }, []);

  useEffect(() => {
    if (ready) warmScenes();
  }, [ready]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || !SHORTCUTS[e.key]) return;
      e.preventDefault();
      jumpToScene(sceneById(SHORTCUTS[e.key]).jump);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <main>
      <div ref={track} style={{ background: '#050505', height: `${TRACK_HEIGHT_VH}vh`, position: 'relative' }}>
        <div className="vryks-viewport">
          <BrandMark ready={ready} />
          <HeroScene />
          <MobileNav />
          <NotchNav />

          <During from={0.075} to={0.205}>
            <EnterStudioScene />
          </During>

          {SCENES.map((scene, i) => {
            const Scene = SCENE_COMPONENTS[scene.id];
            return Scene ? (
              <SceneSlot key={scene.id} scene={scene} z={12 + i}>
                {(p) => (
                  <Suspense fallback={null}>
                    <Scene scrollProgress={p} />
                  </Suspense>
                )}
              </SceneSlot>
            ) : null;
          })}

          <TransitionLayer />
        </div>
      </div>
      <ScrollCounter />
      <ChapterMark />
      <div id="grain-overlay" aria-hidden="true" />
      <BookingHost />
      <Preloader onDone={() => setReady(true)} />
    </main>
  );
}
