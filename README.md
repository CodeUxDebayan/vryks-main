# VRYKS

The VRYKS studio site: one scroll-driven film in thirteen scenes, from the antique-meets-sci-fi hero to the footer.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build into dist/
npm run preview   # serve dist/
```

## How it works

The page is a single tall scroll track with a sticky 100vh viewport. Scrolling moves a global **playhead** (0 to 1); every scene, transition and nav state reads from it.

| Path | What lives there |
| --- | --- |
| `src/experience/scenes.ts` | The running order. Each scene's timing window, nav label, chapter title, glyph and cut style. Change timing here and everything follows. |
| `src/experience/stage.ts` | Lenis smooth scroll on the GSAP ticker, the `playhead` motion value, `jumpToScene()`. Long jumps are shot as covered cuts instead of scrolling past every scene. |
| `src/experience/SceneSlot.tsx` | Mounts a scene a beat before it is needed, feeds it local progress, and handles the push-in and push-out. Only the active scene re-renders while scrolling. |
| `src/experience/transitions.ts` | How each scene hands over to the next, and when: zoom, morph (the next scene through a growing shape), dissolve (halftone or burn), tiles, shutter or dip with a chapter title, and CRT. Every change is a different shot. |
| `src/experience/TransitionLayer.tsx` | Draws those changes. Each is a paused GSAP timeline scrubbed by the playhead (MorphSVG, DrawSVG, SplitText), so it plays backwards too. Long nav jumps reuse the letterbox as a timed cut. `SceneSlot` does the camera side: zoom-through, CRT collapse and boot, the morph clip. |
| `src/experience/glyphs.ts` | One line drawing per scene, used by the title cards and the preloader. |
| `src/gl/DissolveCurtain.ts` | The dissolve shader: halftone dots or a burning front, at half resolution, only while a dissolve is on screen. |
| `src/scenes/HeroStatue.tsx` | The statue that assembles from fragments, and the callouts that draw and decode. The hero's exit zooms into the visor (`visor.ts`), whose light becomes the studio's horizon. |
| `src/scenes/` | One file per scene. Scenes after the studio are lazy-loaded and warmed in idle time. |
| `src/gl/` | Raw WebGL: the hero prism (three.js) and the studio threads (OGL). |
| `src/components/` | Wordmark, notch nav, mobile nav, cursor counter, preloader, `KineticText`. |
| `src/data/studio.ts` | Studio facts: projects, founders, disciplines, contact. Every name and claim on the page comes from here. |

## Design system

- **Type:** Helvetica Neue carries the site (`--font-sans`, thin to heavy), Apple Garamond italic is the one accent voice (`--font-serif`), JetBrains Mono for labels and code (`--font-mono`). Gazpacho is the wordmark only. Never set a font by name in a component; use the tokens.
- **Colour:** one accent, lime `#eaff00`, used rarely. No coloured glows, gradient text or second accent colours in the interface; richness lives inside each scene's own picture.
- **Spacing:** the 4px scale (4, 8, 12, 16, 24, 32…), 2px only for nudges inside small controls.
- **Kinetic type:** `KineticText` scrubs a headline in by word or by character, rising out of masks. Scene titles use it; the footer wordmark, the pillar words and the departures board have their own letter-level motion.
- **The thread:** `ChapterMark` on the left edge morphs one lime glyph into the next chapter's as you scroll, so the page reads as one journey.

## Content rules

- Clients, projects and people come from `src/data/studio.ts`, which mirrors vryks.com.
- The card table deals real projects. Signed client quotes go in `QUOTES`; once they are there, they replace the project lines card by card and the heading switches to testimonials.
- No invented metrics, logos or quotes.

## Performance notes

- Scroll never re-renders the page shell; scenes subscribe to the playhead themselves.
- WebGL scenes only exist while their window is on screen, cap device pixel ratio, and use real frame time.
- Fonts are subset WOFF2 in `public/type/` (licences in `public/type/licenses/`).
- `prefers-reduced-motion` turns off smoothing, cuts and push-ins; scenes cross-fade instead.
