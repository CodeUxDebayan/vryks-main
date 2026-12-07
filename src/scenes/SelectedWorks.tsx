import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { clamp01, phase } from '../lib/math';
import { jumpToScene } from '../experience/stage';
import { IN_HOUSE, PROJECTS } from '../data/studio';
import { KineticText } from '../components/KineticText';

/* ═══════════════════════════════════════════════════════════════════════
   08 — SELECTED WORKS (100VH CONTINUOUS 3D CURVED WIREFRAME GALLERY TUNNEL)
   ═══════════════════════════════════════════════════════════════════════ */
interface WorkItem {
  client: string;
  scope: string;
  sector: string;
  year: string;
  mount: 'left' | 'right' | 'ceiling';
  accent: string;
  accentSecondary: string;
  metric: string;
  url?: string;
  medium: string;
  summary: string;
  artStyle: 'afterglow' | 'topo' | 'prism' | 'pixel' | 'pulse' | 'cloud';
}

/** Each tunnel bay's mount, palette and generated artwork, in hanging order. */
const BAYS: Pick<WorkItem, 'mount' | 'accent' | 'accentSecondary' | 'artStyle'>[] = [
  { mount: 'right', accent: '#ff8a00', accentSecondary: '#f43f5e', artStyle: 'afterglow' },
  { mount: 'left', accent: '#93c5fd', accentSecondary: '#a855f7', artStyle: 'pixel' },
  { mount: 'ceiling', accent: '#22d3ee', accentSecondary: '#10b981', artStyle: 'topo' },
  { mount: 'right', accent: '#60a5fa', accentSecondary: '#e2e8f0', artStyle: 'prism' },
  { mount: 'left', accent: '#ff3b5c', accentSecondary: '#fb923c', artStyle: 'pulse' },
  { mount: 'ceiling', accent: '#e2e8f0', accentSecondary: '#93c5fd', artStyle: 'cloud' },
];

const portal = IN_HOUSE[0];
const SELECTED_WORKS: WorkItem[] = [
  ...PROJECTS.map((p) => ({
    client: p.client,
    scope: p.scope,
    sector: p.sector,
    year: p.year,
    url: p.url,
    metric: p.url.replace(/^https?:\/\//, '').replace(/\/$/, ''),
    medium: p.services.join(', '),
    summary: `${p.scope}, delivered as ${p.services.join(', ').toLowerCase()}.`,
  })),
  {
    client: portal.name,
    scope: portal.scope,
    sector: 'In-house',
    year: '2026',
    metric: portal.status,
    medium: portal.services.join(', '),
    summary: `${portal.scope}. Built on our own infrastructure.`,
  },
].map((w, i) => ({ ...BAYS[i], ...w }));

const TUNNEL_Z_START = 4.2;
const TUNNEL_Z_END = -66;
/** Local progress at which the camera has dived out of the tunnel's end. */
const DIVE_MAX = 1.12;
const PANEL_Z_POSITIONS = [-7.5, -18.5, -29.5, -40.5, -51.5, -62.5];

function sampleTunnelCenter(z: number): THREE.Vector3 {
  const x = Math.sin(z * 0.072) * 3.8 + Math.cos(z * 0.034) * 1.1 - 1.1;
  const y = Math.sin(z * 0.048) * 0.42;
  return new THREE.Vector3(x, y, z);
}

/** Work panels: the picture ripples like liquid out from the pointer while hovered. */
const LIQUID_VERT = `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const LIQUID_FRAG = `
uniform sampler2D uMap;
uniform float uHover;
uniform float uTime;
uniform vec2 uPoint;
uniform float uLight;
varying vec2 vUv;
void main() {
  vec2 d = vUv - uPoint;
  float r = length(d * vec2(1.6, 1.0));
  // Rings spread out from the pointer and die away with distance.
  float wave = sin(r * 38.0 - uTime * 5.5) * exp(-r * 4.0);
  vec2 flow = vec2(sin(vUv.y * 9.0 + uTime * 1.7), cos(vUv.x * 7.0 + uTime * 1.3));
  vec2 uv = vUv + (normalize(d + 1e-4) * wave * 0.018 + flow * 0.006) * uHover;
  vec4 c = texture2D(uMap, clamp(uv, 0.0, 1.0));
  gl_FragColor = vec4(c.rgb * uLight, c.a);
}
`;

function sampleTunnelFrame(z: number) {
  const pos = sampleTunnelCenter(z);
  const ahead = sampleTunnelCenter(z - 0.6);
  const forward = ahead.clone().sub(pos).normalize();
  const worldUp = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(forward, worldUp).normalize();
  const up = new THREE.Vector3().crossVectors(right, forward).normalize();
  return { pos, forward, right, up };
}

function createExhibitionArtworkCanvas(work: WorkItem, index: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = '#07080d';
  ctx.fillRect(0, 0, w, h);

  if (work.artStyle === 'afterglow') {
    const g = ctx.createRadialGradient(w * 0.62, h * 0.48, 20, w * 0.56, h * 0.5, w * 0.6);
    g.addColorStop(0, '#fef08a');
    g.addColorStop(0.28, work.accent);
    g.addColorStop(0.65, work.accentSecondary);
    g.addColorStop(1, '#090910');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (work.artStyle === 'pixel') {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#070914');
    g.addColorStop(0.5, '#1e1b4b');
    g.addColorStop(1, '#090b12');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let x = 24; x < w - 24; x += 18) {
      const len = 80 + Math.sin(x * 0.08 + index) * 140 + (x % 5) * 28;
      const top = h * 0.5 - len * 0.5;
      const colG = ctx.createLinearGradient(0, top, 0, top + len);
      colG.addColorStop(0, 'transparent');
      colG.addColorStop(0.5, x % 36 === 0 ? work.accent : work.accentSecondary);
      colG.addColorStop(1, 'transparent');
      ctx.fillStyle = colG;
      ctx.fillRect(x, top, 6, len);
    }
  } else if (work.artStyle === 'topo') {
    ctx.fillStyle = '#05080f';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = work.accent;
    ctx.lineWidth = 2.6;
    for (let row = 0; row < 12; row++) {
      ctx.beginPath();
      const baseY = 36 + row * 31;
      for (let x = 0; x <= w; x += 14) {
        const y = baseY + Math.sin(x * 0.018 + row * 0.6) * 18 + Math.cos(x * 0.032 - row) * 9;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.globalAlpha = 0.35 + (row % 3) * 0.22;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (work.artStyle === 'prism') {
    const g = ctx.createLinearGradient(0, h, w, 0);
    g.addColorStop(0, '#060812');
    g.addColorStop(0.45, '#0c4a6e');
    g.addColorStop(1, '#060812');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = work.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.16);
    ctx.lineTo(w * 0.28, h * 0.78);
    ctx.lineTo(w * 0.72, h * 0.78);
    ctx.closePath();
    ctx.stroke();
    const beamG = ctx.createLinearGradient(w * 0.1, h * 0.45, w * 0.9, h * 0.45);
    beamG.addColorStop(0, work.accentSecondary);
    beamG.addColorStop(0.5, '#ffffff');
    beamG.addColorStop(1, work.accent);
    ctx.fillStyle = beamG;
    ctx.globalAlpha = 0.48;
    ctx.fillRect(0, h * 0.43, w, h * 0.14);
    ctx.globalAlpha = 1;
  } else if (work.artStyle === 'pulse') {
    const g = ctx.createRadialGradient(w * 0.45, h * 0.5, 10, w * 0.45, h * 0.5, w * 0.55);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.22, work.accent);
    g.addColorStop(0.6, work.accentSecondary);
    g.addColorStop(1, '#08070d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let r = 60; r < 260; r += 44) {
      ctx.beginPath();
      ctx.arc(w * 0.45, h * 0.5, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  } else {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.42, 30, w * 0.5, h * 0.5, w * 0.62);
    g.addColorStop(0, 'rgba(255,255,255,0.92)');
    g.addColorStop(0.35, 'rgba(148,163,184,0.48)');
    g.addColorStop(0.75, 'rgba(30,41,59,0.75)');
    g.addColorStop(1, '#05070d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  // Subtle architectural corner metadata plate inside artwork
  const fade = ctx.createLinearGradient(0, h * 0.62, 0, h);
  fade.addColorStop(0, 'transparent');
  fade.addColorStop(1, 'rgba(4,5,9,0.78)');
  ctx.fillStyle = fade;
  ctx.fillRect(0, h * 0.62, w, h * 0.38);

  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.font = '600 18px "Helvetica Neue Local", Helvetica, Arial, sans-serif';
  ctx.fillText(`0${index + 1}  ${work.sector}`, 26, h - 56);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 34px "Helvetica Neue Local", "Helvetica Neue", Helvetica, sans-serif';
  ctx.fillText(work.client, 26, h - 22);

  return canvas;
}

/** "Personal brand · Personal brand and portfolio" says one thing twice; drop the sector when the scope already opens with it. */
const workMeta = (w: WorkItem) =>
  w.scope.toLowerCase().startsWith(w.sector.toLowerCase()) ? `${w.scope} · ${w.year}` : `${w.sector} · ${w.scope} · ${w.year}`;

export function SelectedWorksScene({ scrollProgress = 0.5 }: { scrollProgress?: number }) {
  const mountRef = useRef<HTMLDivElement>(null);
  // Past 1 the scene keeps running for one last push through the open end.
  const targetPRef = useRef(Math.min(DIVE_MAX, Math.max(0, scrollProgress)));
  const [activeWorkIdx, setActiveWorkIdx] = useState(0);
  const [selectedWorkIdx, setSelectedWorkIdx] = useState<number | null>(null);
  const [hoveredWorkIdx, setHoveredWorkIdx] = useState<number | null>(null);

  useEffect(() => {
    targetPRef.current = Math.min(DIVE_MAX, Math.max(0, scrollProgress));
  }, [scrollProgress]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(width < height ? 68 : 58, width / Math.max(1, height), 0.1, 140);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 768 ? 1.1 : 1.5));
    container.appendChild(renderer.domElement);

    // ─── Curved Wireframe Tunnel Mesh (floor, ceiling, walls) ──────────────
    const halfW = 4.9;
    const halfH = 3.1;
    const zSteps = 46;
    const zMin = 6;
    const zMax = -82;
    const hSubdivs = 7;
    const vSubdivs = 5;

    const gridPositions: number[] = [];
    const gridColors: number[] = [];

    const pushSeg = (a: THREE.Vector3, b: THREE.Vector3, alphaA: number, alphaB: number) => {
      gridPositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
      gridColors.push(alphaA * 0.85, alphaA * 0.92, alphaA, alphaB * 0.85, alphaB * 0.92, alphaB);
    };

    // Precompute perimeter points per slice so adjacent slices connect cleanly into rails & ribs
    const ringPoints = (frame: ReturnType<typeof sampleTunnelFrame>) => {
      const pts: THREE.Vector3[] = [];
      const corner = (lx: number, ly: number) =>
        frame.pos
          .clone()
          .addScaledVector(frame.right, lx)
          .addScaledVector(frame.up, ly);
      for (let i = 0; i < hSubdivs; i++) pts.push(corner(-halfW + (2 * halfW * i) / hSubdivs, halfH));
      for (let i = 0; i < vSubdivs; i++) pts.push(corner(halfW, halfH - (2 * halfH * i) / vSubdivs));
      for (let i = 0; i < hSubdivs; i++) pts.push(corner(halfW - (2 * halfW * i) / hSubdivs, -halfH));
      for (let i = 0; i < vSubdivs; i++) pts.push(corner(-halfW, -halfH + (2 * halfH * i) / vSubdivs));
      return pts;
    };

    const slices: THREE.Vector3[][] = [];
    const sliceFade: number[] = [];
    for (let s = 0; s <= zSteps; s++) {
      const t = s / zSteps;
      const z = zMin + (zMax - zMin) * t;
      slices.push(ringPoints(sampleTunnelFrame(z)));
      const fade = Math.max(0.06, 0.34 * (1 - t * 0.72));
      sliceFade.push(fade);
    }

    for (let s = 0; s <= zSteps; s++) {
      const ring = slices[s];
      const f = sliceFade[s];
      for (let i = 0; i < ring.length; i++) {
        pushSeg(ring[i], ring[(i + 1) % ring.length], f, f);
        if (s < zSteps) {
          pushSeg(ring[i], slices[s + 1][i], f, sliceFade[s + 1]);
        }
      }
    }

    const tunnelGeo = new THREE.BufferGeometry();
    tunnelGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridPositions, 3));
    tunnelGeo.setAttribute('color', new THREE.Float32BufferAttribute(gridColors, 3));
    const tunnelMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const tunnelWireframe = new THREE.LineSegments(tunnelGeo, tunnelMat);
    scene.add(tunnelWireframe);

    // ─── Mounted Lightbox Project Panels Integrated Into Tunnel Bays ──────
    const panelMeshes: THREE.Mesh[] = [];
    const panelTextures: THREE.Texture[] = [];
    const panelGeos: THREE.BufferGeometry[] = [];
    const panelMats: THREE.Material[] = [];



    // Each project is a panel laid on the tunnel wall along the grid itself:
    // three cells wide and three tall, its edges on the grid's ribs and rails,
    // every vertex taken from the same tunnel frame as the wireframe, so the
    // panel bends with the tunnel and takes its perspective. It sits flush on
    // the wall and draws over the grid, so no line ever crosses a picture.
    const RECESS = 0.38;
    const FLUSH = 0;
    const ribSpacing = (zMax - zMin) / zSteps;
    const cellH = (2 * halfH) / vSubdivs;
    const yTop = 1.5 * cellH;
    const yBottom = -1.5 * cellH;
    const SEGMENTS = 12;

    SELECTED_WORKS.forEach((work, idx) => {
      const side = idx % 2 === 0 ? 1 : -1;
      // Snap to ribs so the window spans exactly three grid cells.
      const k0 = Math.round((PANEL_Z_POSITIONS[idx] - zMin) / ribSpacing - 1.5);
      const zNear = zMin + k0 * ribSpacing;
      const zFar = zMin + (k0 + 3) * ribSpacing;
      const at = (u: number, y: number, out: number) => {
        const f = sampleTunnelFrame(zNear + (zFar - zNear) * u);
        return f.pos.clone().addScaledVector(f.right, side * (halfW + out)).addScaledVector(f.up, y);
      };

      const tex = new THREE.CanvasTexture(createExhibitionArtworkCanvas(work, idx));
      tex.needsUpdate = true;
      panelTextures.push(tex);

      // The picture: a strip of quads following the wall's curve, recessed behind it.
      const positions: number[] = [];
      const uvs: number[] = [];
      const indices: number[] = [];
      for (let i = 0; i <= SEGMENTS; i++) {
        const u = i / SEGMENTS;
        // Facing a wall, its left edge is the far end on the right wall and the near end on the left.
        const texU = side > 0 ? 1 - u : u;
        for (const [y, v] of [[yTop, 1], [yBottom, 0]] as const) {
          const p = at(u, y, FLUSH);
          positions.push(p.x, p.y, p.z);
          uvs.push(texU, v);
        }
        if (i < SEGMENTS) {
          const a = i * 2;
          indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      pGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      pGeo.setIndex(indices);
      panelGeos.push(pGeo);
      // Drawn in the transparent pass after the grid, with no depth test, so
      // no tunnel line ever crosses a picture.
      const pMat = new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: tex },
          uHover: { value: 0 },
          uTime: { value: 0 },
          uPoint: { value: new THREE.Vector2(0.5, 0.5) },
          uLight: { value: 0.82 },
        },
        vertexShader: LIQUID_VERT,
        fragmentShader: LIQUID_FRAG,
        side: THREE.DoubleSide,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      });
      panelMats.push(pMat);
      const mesh = new THREE.Mesh(pGeo, pMat);
      mesh.renderOrder = 10;
      // Hovered, the picture eases a little off the wall toward the camera.
      const lift = at(0.5, 0, 0).sub(at(0.5, 0, RECESS)).multiplyScalar(0.5);
      mesh.userData = { workIdx: idx, lift };
      scene.add(mesh);
      panelMeshes.push(mesh);
    });


    // ─── Raycasting & Smooth Spline Camera Glide Loop ───────────────────────
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-99, -99);
    let smoothP = targetPRef.current;
    let pointerX = 0;
    let pointerY = 0;
    let currentHovered = -1;
    let activeReported = -1;
    let rafId = 0;
    let clockT = 0;
    let frame = 0;
    let lastT = performance.now();
    // Hover runs on a clock, not a lerp: each panel's tween advances toward its
    // target over HOVER_IN / HOVER_OUT seconds and is read through an in-out
    // curve, so the lift starts softly, travels, and settles.
    const HOVER_IN = 0.55;
    const HOVER_OUT = 0.7;
    const hoverT = SELECTED_WORKS.map(() => 0);
    const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

    const handleMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      pointerNdc.set(pointerX, pointerY);
    };

    const handleClick = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
      const hits = raycaster.intersectObjects(panelMeshes, false);
      if (hits.length > 0) {
        const hitIdx = hits[0].object.userData.workIdx as number;
        setSelectedWorkIdx(hitIdx);
      }
    };

    container.addEventListener('mousemove', handleMove, { passive: true });
    container.addEventListener('click', handleClick);

    // Mounted early (under the session) so the shaders compile off-screen; once warm,
    // the loop keeps its clock and camera smoothing but skips drawing until the scene starts.
    let warm = 0;
    const animate = (now = performance.now()) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      if (document.hidden) return;
      clockT += dt;

      // Smooth damped camera glide down the curving tunnel
      smoothP += (targetPRef.current - smoothP) * 0.085;
      // The gallery glide ends 6.5 short of the tunnel's mouth; the dive
      // then carries the camera through it into the black beyond.
      const glide = Math.min(1, smoothP);
      const dive = Math.max(0, smoothP - 1) / (DIVE_MAX - 1);
      const camZ = TUNNEL_Z_START + (TUNNEL_Z_END + 6.5 - TUNNEL_Z_START) * glide - 28 * dive * dive * (3 - 2 * dive);
      const curFrame = sampleTunnelFrame(camZ);
      const lookFrame = sampleTunnelFrame(camZ - 11.5);

      camera.position
        .copy(curFrame.pos)
        .addScaledVector(curFrame.right, pointerX * 0.52 + Math.sin(clockT * 0.4) * 0.06)
        .addScaledVector(curFrame.up, pointerY * 0.28 + Math.cos(clockT * 0.35) * 0.05);
      camera.lookAt(
        lookFrame.pos.x + pointerX * 0.85,
        lookFrame.pos.y + pointerY * 0.45,
        lookFrame.pos.z
      );

      if (targetPRef.current <= 0 && smoothP < 0.001 && warm++ > 3) return;

      // Update closest active artwork HUD readout
      let closestIdx = 0;
      let bestDist = Infinity;
      PANEL_Z_POSITIONS.forEach((pz, i) => {
        const dist = Math.abs(camZ - 6.5 - pz);
        if (dist < bestDist) {
          bestDist = dist;
          closestIdx = i;
        }
      });
      if (closestIdx !== activeReported) {
        activeReported = closestIdx;
        setActiveWorkIdx(closestIdx);
      }

      // Raycast hover boost, only every other frame: hover doesn't need 120Hz precision.
      if ((frame++ & 1) === 0) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(panelMeshes, false);
        const hitIdx = hits.length > 0 ? (hits[0].object.userData.workIdx as number) : -1;
        if (hits.length > 0 && hits[0].uv) {
          ((hits[0].object as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.uPoint.value.copy(hits[0].uv);
        }
        if (hitIdx !== currentHovered) {
          currentHovered = hitIdx;
          setHoveredWorkIdx(hitIdx >= 0 ? hitIdx : null);
        }
      }
      panelMeshes.forEach((m, i) => {
        const on = i === currentHovered;
        hoverT[i] = Math.min(1, Math.max(0, hoverT[i] + (on ? dt / HOVER_IN : -dt / HOVER_OUT)));
        const e = easeInOutCubic(hoverT[i]);
        const u = (m.material as THREE.ShaderMaterial).uniforms;
        u.uHover.value = e;
        u.uTime.value = clockT;
        u.uLight.value = 0.82 + 0.18 * e;
        m.position.copy(m.userData.lift as THREE.Vector3).multiplyScalar(e);
      });

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      camera.fov = nw < nh ? 68 : 58;
      camera.aspect = nw / Math.max(1, nh);
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, nw < 768 ? 1.1 : 1.5));
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener('mousemove', handleMove);
      container.removeEventListener('click', handleClick);
      window.removeEventListener('resize', handleResize);
      tunnelGeo.dispose();
      tunnelMat.dispose();
      panelGeos.forEach((g) => g.dispose());
      panelMats.forEach((m) => m.dispose());
      panelTextures.forEach((t) => t.dispose());
      // Release the context now rather than at GC, so passes back and forth never pile up contexts.
      renderer.forceContextLoss();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const p = clamp01(scrollProgress);
  // Arrive with the dark lifting, not after it: the journey releases at ~0.06.
  const sceneIn = phase(p, 0.0, 0.05);
  const headerP = phase(p, 0.03, 0.11);
  const diveBlack = phase(scrollProgress, 0.99, 1.07);
  const activeWork = SELECTED_WORKS[activeWorkIdx] ?? SELECTED_WORKS[0];
  const inspectedWork = selectedWorkIdx !== null ? SELECTED_WORKS[selectedWorkIdx] : null;

  return (
    <section
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#000000',
        color: '#f5f5f0',
        overflow: 'hidden',
        opacity: sceneIn,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(12, 20, 42, 0.22) 0%, rgba(0, 0, 0, 0.96) 76%)',
          pointerEvents: 'none',
        }}
      />

      {/* Fullscreen WebGL Three.js Curved Wireframe Exhibition Tunnel */}
      <div
        ref={mountRef}
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 2,
          cursor: hoveredWorkIdx !== null ? 'pointer' : 'default',
        }}
      />

      {/* Overlays: they leave before the dive, so only the tunnel's mouth is left to fill the frame. */}
      <div style={{ opacity: 1 - phase(scrollProgress, 0.97, 1.02) }}>
      {/* Top Centered Gallery Header HUD */}
      <div
        style={{
          position: 'absolute',
          top: 'clamp(4.4rem, 7.6vh, 5.4rem)',
          left: '50%',
          transform: `translateX(-50%) translateY(${(1 - headerP) * 18}px)`,
          zIndex: 10,
          textAlign: 'center',
          pointerEvents: 'none',
          opacity: headerP,
          width: 'min(92vw, 680px)',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontFamily: 'var(--font-mono)',
            fontSize: '10.5px',
            fontWeight: 600,
            letterSpacing: '0.24em',
            textTransform: 'uppercase',
            color: 'rgba(245, 245, 240, 0.65)',
            marginBottom: '0.3rem',
          }}
        >
          <span>Our Works</span>
        </div>
        <h2
          style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 600,
            fontSize: 'clamp(2.1rem, 4.1vw, 3.6rem)',
            lineHeight: 1.02,
            letterSpacing: '-0.03em',
            margin: 0,
          }}
        >
          <KineticText
            by="char"
            progress={headerP}
            parts={[
              { text: 'Proof, ', style: { fontFamily: 'var(--font-sans)', fontWeight: 600, letterSpacing: '-0.03em' } },
              { text: 'curated.', style: { fontFamily: 'var(--font-code)', fontStyle: 'normal', fontWeight: 400, letterSpacing: '-0.02em' } },
            ]}
          />
        </h2>
      </div>

      {/* Pinterest-Style Right Edge Vertical Depth Index Ruler */}
      <div
        className="hidden md:flex"
        style={{
          position: 'absolute',
          right: 'clamp(1.2rem, 2.5vw, 2.2rem)',
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 12,
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: '16px',
        }}
      >
        {SELECTED_WORKS.map((w, idx) => {
          const isActive = idx === activeWorkIdx;
          return (
            <button
              key={w.client}
              type="button"
              onClick={() => {
                setSelectedWorkIdx(idx);
                jumpToScene(0.605 + (idx / SELECTED_WORKS.length) * 0.11);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '12px',
                background: 'transparent',
                border: 'none',
                padding: '2px 0',
                cursor: 'pointer',
                color: isActive ? '#ffffff' : 'rgba(255, 255, 255, 0.45)',
                fontFamily: 'var(--font-sans)',
                fontWeight: isActive ? 600 : 400,
                fontSize: '13px',
                letterSpacing: '-0.005em',
                transition: 'color 0.3s var(--ease-out-quart)',
              }}
            >
              <span>{w.client}</span>
              <span
                style={{
                  width: isActive ? '26px' : '12px',
                  height: '1.5px',
                  background: isActive ? '#ffffff' : 'rgba(255, 255, 255, 0.28)',
                  transition: 'width 0.25s ease, background 0.25s ease',
                }}
              />
            </button>
          );
        })}
      </div>

      {/* A low scrim so the readout sits on calm ground instead of the tunnel's lines. */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: '42vh',
          zIndex: 9,
          pointerEvents: 'none',
          background: 'linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.5) 45%, transparent 100%)',
        }}
      />

      {/* Bottom-left readout: title and project bio. */}
      <div
        style={{
          position: 'absolute',
          bottom: 'clamp(2rem, 6vh, 4rem)',
          left: 'clamp(1rem, 3.4vw, 3rem)',
          right: 'clamp(1rem, 3.4vw, 3rem)',
          zIndex: 10,
          maxWidth: '520px',
          pointerEvents: 'none',
        }}
      >
        <button
          type="button"
          onClick={() => setSelectedWorkIdx(activeWorkIdx)}
          style={{
            pointerEvents: 'auto',
            background: 'transparent',
            border: 'none',
            padding: 0,
            textAlign: 'left',
            cursor: 'pointer',
          }}
        >
          <h3
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 700,
              fontSize: 'clamp(1.8rem, 3.5vw, 3.1rem)',
              lineHeight: 0.98,
              letterSpacing: '-0.03em',
              color: '#ffffff',
              margin: '0 0 12px 0',
            }}
          >
            {activeWork.client}
          </h3>
        </button>
        <div
          style={{
            fontFamily: 'var(--font-serif)',
            fontStyle: 'normal',
            fontSize: 'clamp(16px, 1.3vw, 20px)',
            lineHeight: 1.35,
            color: 'rgba(245, 245, 240, 0.82)',
          }}
        >
          {workMeta(activeWork)}
        </div>
      </div>

      {/* Bottom-Right Direct Action Button */}
      <div
        style={{
          position: 'absolute',
          bottom: 'clamp(1rem, 3.2vh, 2.5rem)',
          right: 'clamp(1rem, 3.4vw, 3rem)',
          zIndex: 12,
        }}
      >
        <button
          type="button"
          onClick={() => jumpToScene(0.56)}
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            padding: '12px 24px',
            borderRadius: '999px',
            background: '#f5f5f0',
            color: '#050505',
            fontWeight: 700,
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 10px 28px rgba(0, 0, 0, 0.65)',
          }}
        >
          Start the story →
        </button>
      </div>

      </div>

      {/* Black rectangle expanding at the end of the tunnel grid until it fills 100% of the screen */}
      {diveBlack > 0 && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: `${(diveBlack * 104).toFixed(2)}vw`,
            height: `${(diveBlack * 104).toFixed(2)}vh`,
            transform: 'translate(-50%, -50%)',
            backgroundColor: '#000000',
            zIndex: 18,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Exhibition Detail Modal — Dark Slate Folder-Glass Window UI inspired by Ref Img 2 */}
      <AnimatePresence>
        {inspectedWork && selectedWorkIdx !== null && (
          <motion.div
            key="work-inspector"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.16 } }}
            onClick={() => setSelectedWorkIdx(null)}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 40,
              background: 'rgba(3, 5, 10, 0.82)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 'clamp(1rem, 4vw, 2.5rem)',
            }}
          >
            <motion.div
              initial={{ scale: 0.94, y: 18, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, y: 12, opacity: 0, transition: { duration: 0.16 } }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '560px',
                borderRadius: '24px',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                background:
                  'radial-gradient(ellipse at 18% 0%, rgba(37, 99, 235, 0.22) 0%, transparent 52%), radial-gradient(ellipse at 92% 100%, rgba(14, 165, 233, 0.12) 0%, transparent 45%), linear-gradient(175deg, #131823 0%, #0a0d14 100%)',
                boxShadow: '0 34px 90px rgba(0, 0, 0, 0.88), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
                padding: 'clamp(1.2rem, 2.8vw, 1.75rem)',
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                gap: 'clamp(1rem, 2.2vh, 1.4rem)',
              }}
            >
              {/* Micro Dot Matrix Texture Overlay */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px)',
                  backgroundSize: '11px 11px',
                  maskImage: 'linear-gradient(to bottom, black 0%, rgba(0,0,0,0.25) 45%, transparent 100%)',
                  WebkitMaskImage: 'linear-gradient(to bottom, black 0%, rgba(0,0,0,0.25) 45%, transparent 100%)',
                  pointerEvents: 'none',
                }}
              />

              {/* Circular Top-Right Close Button */}
              <button
                type="button"
                aria-label="Close exhibition detail"
                onClick={() => setSelectedWorkIdx(null)}
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  zIndex: 4,
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: 'rgba(255, 255, 255, 0.78)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'background 0.2s ease, transform 0.2s ease',
                }}
              >
                <X size={14} />
              </button>

              {/* Top Header Row: 3D Tactile Folder Badge + Bold Sans Title & Subtitle */}
              <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', gap: '16px', paddingRight: '36px' }}>
                {/* Tactile Glowing Folder-Card Emblem */}
                <div
                  aria-hidden="true"
                  style={{
                    position: 'relative',
                    width: '64px',
                    height: '58px',
                    flexShrink: 0,
                  }}
                >
                  {/* Folder Rear Tab */}
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '32px',
                      height: '14px',
                      borderTopLeftRadius: '8px',
                      borderTopRightRadius: '6px',
                      background: `linear-gradient(180deg, #1d4ed8 0%, ${inspectedWork.accentSecondary} 100%)`,
                      opacity: 0.9,
                    }}
                  />
                  {/* Folder Inner Paper Peek */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '6px',
                      left: '5px',
                      right: '5px',
                      height: '18px',
                      borderRadius: '6px',
                      background: 'linear-gradient(180deg, #f8fafc 0%, #cbd5e1 100%)',
                      opacity: 0.92,
                    }}
                  />
                  {/* Luminous Front Folder Plate */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '12px',
                      insetInline: 0,
                      bottom: 0,
                      borderRadius: '12px',
                      background: `linear-gradient(160deg, #60a5fa 0%, #2563eb 56%, #1e40af 100%)`,
                      borderTop: '1px solid rgba(255, 255, 255, 0.48)',
                      boxShadow: `0 12px 28px -6px rgba(37, 99, 235, 0.65), 0 0 18px ${inspectedWork.accent}28`,
                      display: 'flex',
                      alignItems: 'flex-end',
                      justifyContent: 'space-between',
                      padding: '8px 8px',
                    }}
                  >
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, color: 'rgba(255,255,255,0.88)' }}>
                      0{selectedWorkIdx + 1}
                    </span>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: inspectedWork.accent, boxShadow: `0 0 6px ${inspectedWork.accent}` }} />
                  </div>
                </div>

                {/* Title & Subtitle */}
                <div style={{ minWidth: 0 }}>
                  <h3
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontWeight: 700,
                      fontSize: 'clamp(1.3rem, 2.2vw, 1.7rem)',
                      lineHeight: 1.1,
                      letterSpacing: '-0.025em',
                      color: '#ffffff',
                      margin: '0 0 4px 0',
                    }}
                  >
                    {inspectedWork.client}
                  </h3>
                  <p
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontSize: '12.5px',
                      color: 'rgba(148, 163, 184, 0.86)',
                      margin: 0,
                      lineHeight: 1.35,
                    }}
                  >
                    {workMeta(inspectedWork)}
                  </p>
                </div>
              </div>

              {/* Lower Recessed Obsidian Content Well (mirroring Ref Img 2 dropzone well) */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  borderRadius: '16px',
                  background: 'rgba(5, 7, 12, 0.84)',
                  border: '1px solid rgba(255, 255, 255, 0.07)',
                  boxShadow: 'inset 0 2px 18px rgba(0, 0, 0, 0.65)',
                  padding: 'clamp(1.1rem, 2.5vw, 1.5rem)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: '12px',
                }}
              >
                <p
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '13.5px',
                    lineHeight: 1.55,
                    color: 'rgba(226, 232, 240, 0.88)',
                    margin: 0,
                    maxWidth: '420px',
                  }}
                >
                  {inspectedWork.summary}
                </p>

                <div
                  style={{
                    width: '100%',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '12px',
                    padding: '12px 12px',
                    borderRadius: '10px',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.07)',
                    fontSize: '11.5px',
                    textAlign: 'left',
                  }}
                >
                  <div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'rgba(148, 163, 184, 0.68)', letterSpacing: '0.12em', marginBottom: '2px' }}>
                      MEDIUM
                    </div>
                    <div style={{ color: '#e2e8f0', fontWeight: 500 }}>{inspectedWork.medium}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'rgba(148, 163, 184, 0.68)', letterSpacing: '0.12em', marginBottom: '2px' }}>
                      {inspectedWork.url ? 'LIVE AT' : 'STATUS'}
                    </div>
                    {inspectedWork.url ? (
                      <a href={inspectedWork.url} target="_blank" rel="noreferrer" style={{ color: '#93c5fd', fontWeight: 700, textDecoration: 'none' }}>
                        {inspectedWork.metric} ↗
                      </a>
                    ) : (
                      <div style={{ color: '#93c5fd', fontWeight: 700 }}>{inspectedWork.metric}</div>
                    )}
                  </div>
                </div>

                {/* Luminous Blue Central Pill CTA + Subtle Next Trigger */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: '12px', marginTop: '4px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedWorkIdx(null);
                      jumpToScene(0.56);
                    }}
                    style={{
                      padding: '12px 24px',
                      borderRadius: '999px',
                      background: 'linear-gradient(180deg, #38bdf8 0%, #0284c7 65%, #1d4ed8 100%)',
                      border: '1px solid rgba(186, 230, 253, 0.45)',
                      color: '#ffffff',
                      fontFamily: 'var(--font-sans)',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      boxShadow: '0 8px 26px rgba(14, 165, 233, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.45)',
                      transition: 'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease',
                    }}
                  >
                    Start similar project →
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedWorkIdx((selectedWorkIdx + 1) % SELECTED_WORKS.length)}
                    style={{
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      padding: '8px 16px',
                      borderRadius: '999px',
                      color: 'rgba(226, 232, 240, 0.78)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      letterSpacing: '0.1em',
                      cursor: 'pointer',
                      transition: 'background 0.22s ease, color 0.22s ease',
                    }}
                  >
                    NEXT PIECE →
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
