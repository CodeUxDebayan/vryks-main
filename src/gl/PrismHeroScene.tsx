import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface PrismHeroSceneProps {
  active?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

type Vec2 = readonly [number, number];

// ─── 1. Exact vgpu.sh Optical Math (Snell's Law + Cauchy + CIE D65) ─────────
const add2 = (a: Vec2, b: Vec2): Vec2 => [a[0] + b[0], a[1] + b[1]];
const sub2 = (a: Vec2, b: Vec2): Vec2 => [a[0] - b[0], a[1] - b[1]];
const scale2 = (a: Vec2, k: number): Vec2 => [a[0] * k, a[1] * k];
const dot2 = (a: Vec2, b: Vec2): number => a[0] * b[0] + a[1] * b[1];
const len2 = (a: Vec2): number => Math.hypot(a[0], a[1]);
const norm2 = (a: Vec2): Vec2 => {
  const l = len2(a) || 1;
  return [a[0] / l, a[1] / l];
};
const cross2 = (a: Vec2, b: Vec2): number => a[0] * b[1] - a[1] * b[0];
const rotate2 = (v: Vec2, rad: number): Vec2 => {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [v[0] * c - v[1] * s, v[0] * s + v[1] * c];
};

function iorAt(wavelengthNm: number, base = 1.245, strength = 0.06): number {
  const um = wavelengthNm * 1e-3;
  return base + strength / (um * um);
}

function refract2(incident: Vec2, normal: Vec2, eta: number): Vec2 | undefined {
  const cosI = -dot2(incident, normal);
  const sinT2 = eta * eta * (1 - cosI * cosI);
  if (sinT2 > 1) return undefined;
  const cosT = Math.sqrt(1 - sinT2);
  return add2(scale2(incident, eta), scale2(normal, eta * cosI - cosT));
}

function reflect2(incident: Vec2, normal: Vec2): Vec2 {
  return sub2(incident, scale2(normal, 2 * dot2(incident, normal)));
}

function fresnelTransmission(incident: Vec2, normal: Vec2, n1: number, n2: number): number {
  const cosI = Math.min(1, Math.max(0, -dot2(incident, normal)));
  const sinT2 = (n1 / n2) * (n1 / n2) * (1 - cosI * cosI);
  if (sinT2 >= 1) return 0;
  const cosT = Math.sqrt(1 - sinT2);
  const rs = (n1 * cosI - n2 * cosT) / (n1 * cosI + n2 * cosT);
  const rp = (n1 * cosT - n2 * cosI) / (n1 * cosT + n2 * cosI);
  return 1 - 0.5 * (rs * rs + rp * rp);
}

function intersectTri(
  tri: readonly [Vec2, Vec2, Vec2],
  origin: Vec2,
  dir: Vec2,
  minT = 1e-4
): { t: number; normal: Vec2; edge: number } | undefined {
  let best: { t: number; normal: Vec2; edge: number } | undefined;
  for (let i = 0; i < 3; i++) {
    const start = tri[i];
    const end = tri[(i + 1) % 3];
    const edge = sub2(end, start);
    const denom = cross2(dir, edge);
    if (denom === 0) continue;
    const offset = sub2(start, origin);
    const t = cross2(offset, edge) / denom;
    const s = cross2(offset, dir) / denom;
    if (t <= minT || s < 0 || s > 1) continue;
    if (best && best.t <= t) continue;
    best = { t, normal: norm2([edge[1], -edge[0]]), edge: i };
  }
  return best;
}

// CIE 1931 2-degree Color Matching Functions (analytical fit)
function cieX(nm: number): number {
  const t1 = (nm - 442.0) * (nm < 442.0 ? 0.0624 : 0.0374);
  const t2 = (nm - 599.8) * (nm < 599.8 ? 0.0264 : 0.0323);
  const t3 = (nm - 501.1) * (nm < 501.1 ? 0.049 : 0.0382);
  return 0.362 * Math.exp(-0.5 * t1 * t1) + 1.056 * Math.exp(-0.5 * t2 * t2) - 0.065 * Math.exp(-0.5 * t3 * t3);
}
function cieY(nm: number): number {
  const t1 = (nm - 568.8) * (nm < 568.8 ? 0.0213 : 0.0247);
  const t2 = (nm - 530.9) * (nm < 530.9 ? 0.0613 : 0.0322);
  return 0.821 * Math.exp(-0.5 * t1 * t1) + 0.286 * Math.exp(-0.5 * t2 * t2);
}
function cieZ(nm: number): number {
  const t1 = (nm - 437.0) * (nm < 437.0 ? 0.0845 : 0.0278);
  const t2 = (nm - 459.0) * (nm < 459.0 ? 0.0385 : 0.0725);
  return 1.217 * Math.exp(-0.5 * t1 * t1) + 0.681 * Math.exp(-0.5 * t2 * t2);
}

function wavelengthToRgb(nm: number): [number, number, number] {
  const x = cieX(nm);
  const y = cieY(nm);
  const z = cieZ(nm);
  const rgb: [number, number, number] = [
    3.2406 * x - 1.5372 * y - 0.4986 * z,
    -0.9689 * x + 1.8758 * y + 0.0415 * z,
    0.0557 * x - 0.204 * y + 1.057 * z,
  ];
  const minC = Math.min(0, rgb[0], rgb[1], rgb[2]);
  const pos: [number, number, number] = [rgb[0] - minC, rgb[1] - minC, rgb[2] - minC];
  const peak = Math.max(pos[0], pos[1], pos[2], 1e-6);
  const power = (1 - Math.exp(-4.5 * y)) / (1 - Math.exp(-4.5));
  return [
    (pos[0] / peak) * power * 1.15,
    (pos[1] / peak) * power * 1.0,
    (pos[2] / peak) * power * 1.85,
  ];
}

// Precompute spectral LUT for 48 wavelengths (400nm - 700nm)
const SPECTRAL_SAMPLES = 48;
const BEAM_SLICES = 10;
const SPECTRAL_LUT = Array.from({ length: SPECTRAL_SAMPLES }, (_, i) => {
  const nm = 400 + (300 * i) / (SPECTRAL_SAMPLES - 1);
  return { nm, rgb: wavelengthToRgb(nm) };
});

// ─── 2. Beveled Equilateral Triangle Prism Geometry ─────────────────────────
function createBeveledPrismGeometry(
  tri: readonly [Vec2, Vec2, Vec2],
  depth: number,
  bevelRadius = 0.025
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  // Create rounded triangle contour
  const corners = tri;
  const pts: Vec2[] = [];
  for (let i = 0; i < 3; i++) {
    const prev = corners[(i + 2) % 3];
    const curr = corners[i];
    const next = corners[(i + 1) % 3];
    const d1 = norm2(sub2(prev, curr));
    const d2 = norm2(sub2(next, curr));
    const p1 = add2(curr, scale2(d1, bevelRadius * 1.5));
    const p2 = add2(curr, scale2(d2, bevelRadius * 1.5));
    pts.push(p1, p2);
  }

  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < 3; i++) {
    const pEnd = pts[i * 2 + 1];
    const corner = corners[i];
    shape.quadraticCurveTo(corner[0], corner[1], pEnd[0], pEnd[1]);
    const nextStart = pts[((i + 1) % 3) * 2];
    shape.lineTo(nextStart[0], nextStart[1]);
  }
  shape.closePath();

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth,
    bevelEnabled: true,
    bevelThickness: bevelRadius,
    bevelSize: bevelRadius,
    bevelSegments: 5,
    curveSegments: 8,
  };

  const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geo.translate(0, 0, -depth * 0.5);
  geo.computeVertexNormals();
  return geo;
}

export const PrismHeroScene: React.FC<PrismHeroSceneProps> = ({ active = true, className, style }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let animationFrameId: number;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // ─── Scene & Camera ──────────────────────────────────────────────
    const scene = new THREE.Scene();
    const aspect = width / Math.max(1, height);
    const getResponsiveCamZ = (a: number) => (a < 0.92 ? 7.2 * Math.min(1.62, 0.94 / Math.max(a, 0.45)) : 7.2);
    let baseCamZ = getResponsiveCamZ(aspect);
    const camera = new THREE.PerspectiveCamera(34, aspect, 0.1, 100);
    camera.position.set(0, 0, baseCamZ);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 768 ? 1.25 : 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    // ─── Studio Environment Map (Procedural for crisp bevel reflections) ─
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x020204);

    // Studio softboxes to create the sharp white edge highlights seen on vgpu.sh
    const stripGeo = new THREE.PlaneGeometry(14, 1.2);
    const stripMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    const topStrip = new THREE.Mesh(stripGeo, stripMat);
    topStrip.position.set(0, 5, 3);
    topStrip.rotation.x = Math.PI / 3;
    envScene.add(topStrip);

    const sideStrip = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 14), stripMat);
    sideStrip.position.set(5, 1, 3);
    sideStrip.rotation.y = -Math.PI / 3;
    envScene.add(sideStrip);

    const leftStrip = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 14), stripMat);
    leftStrip.position.set(-5, -1, 3);
    leftStrip.rotation.y = Math.PI / 3;
    envScene.add(leftStrip);

    const bottomStrip = new THREE.Mesh(new THREE.PlaneGeometry(14, 0.8), stripMat);
    bottomStrip.position.set(0, -5, 3);
    bottomStrip.rotation.x = -Math.PI / 3;
    envScene.add(bottomStrip);

    const envRT = pmremGenerator.fromScene(envScene, 0.015);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // ─── Prism Triangle Coordinates (Equilateral, upright) ───────────
    // Positioned heroically behind/right of center so glass bevels & rainbow fan frame the wordmark
    const prismCenterX = 0.42;
    const prismCenterY = -0.10;
    const R = 1.60;
    const tri: readonly [Vec2, Vec2, Vec2] = [
      [prismCenterX, prismCenterY + R], // Top apex (a)
      [prismCenterX - R * 0.866, prismCenterY - R * 0.5], // Bottom-left (b)
      [prismCenterX + R * 0.866, prismCenterY - R * 0.5], // Bottom-right (c)
    ];

    // ─── Dedicated Studio Rim Lights so Glass Prism Bevels Pop ────────
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(3.5, 4.5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x38bdf8, 3.2, 16);
    rimLight.position.set(-2.5, 2.2, 3.5);
    scene.add(rimLight);

    const warmCoreLight = new THREE.PointLight(0xf59e0b, 2.4, 14);
    warmCoreLight.position.set(1.5, -1.8, 3.0);
    scene.add(warmCoreLight);

    // ─── Crystal Glass Prism Mesh (See-through Optical Glass + Fresnel) ─
    const prismGroup = new THREE.Group();
    scene.add(prismGroup);

    // Background nebula glow behind the prism for subtle optical depth
    const bgGlowGeo = new THREE.PlaneGeometry(7.6, 4.6);
    const bgGlowCanvas = document.createElement('canvas');
    bgGlowCanvas.width = 256;
    bgGlowCanvas.height = 256;
    const bgCtx = bgGlowCanvas.getContext('2d');
    if (bgCtx) {
      const grad = bgCtx.createRadialGradient(128, 128, 12, 128, 128, 128);
      grad.addColorStop(0, 'rgba(30, 58, 138, 0.32)');
      grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.16)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      bgCtx.fillStyle = grad;
      bgCtx.fillRect(0, 0, 256, 256);
    }
    const bgGlowTex = new THREE.CanvasTexture(bgGlowCanvas);
    const bgGlowMat = new THREE.MeshBasicMaterial({
      map: bgGlowTex,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const bgGlowMesh = new THREE.Mesh(bgGlowGeo, bgGlowMat);
    bgGlowMesh.position.set(prismCenterX, prismCenterY, -1.4);
    scene.add(bgGlowMesh);

    const prismGeo = createBeveledPrismGeometry(tri, 0.48, 0.052);

    // Rear crystal walls & back bevels seen through the prism interior
    const glassBackMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x0b162a),
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      roughness: 0.03,
      metalness: 0.0,
      ior: 1.56,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.015,
      iridescence: 0.75,
      iridescenceIOR: 1.38,
      envMapIntensity: 3.4,
      side: THREE.BackSide,
    });
    const prismBackMesh = new THREE.Mesh(prismGeo, glassBackMat);
    prismBackMesh.renderOrder = 1;
    prismGroup.add(prismBackMesh);

    // Front see-through optical glass body with physical iridescence & dark tint
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x081224),
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      roughness: 0.015,
      metalness: 0.0,
      ior: 1.62,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.012,
      iridescence: 0.9,
      iridescenceIOR: 1.4,
      envMapIntensity: 4.4,
      side: THREE.FrontSide,
    });
    const prismMesh = new THREE.Mesh(prismGeo, glassMat);
    prismMesh.renderOrder = 4;
    prismGroup.add(prismMesh);

    // Optical Fresnel + diagonal softbox sheen + bevel specular glints (additive)
    const fresnelUniforms = {
      uMouse: { value: new THREE.Vector2(0, 0) },
      uTime: { value: 0 },
    };
    const prismFresnelMat = new THREE.ShaderMaterial({
      uniforms: fresnelUniforms,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.FrontSide,
      vertexShader: /* glsl */ `
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        varying vec2 vLocalPos;
        void main() {
          vLocalPos = position.xy;
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPosition.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * worldPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec2 uMouse;
        uniform float uTime;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        varying vec2 vLocalPos;
        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          float ndotv = max(abs(dot(N, V)), 0.0);

          float fresnel = pow(1.0 - ndotv, 2.7);
          float rimSharp = pow(1.0 - ndotv, 5.2);

          vec2 sheenCoord = vLocalPos * vec2(0.75, 0.52) - uMouse * 0.42;
          float band1 = smoothstep(0.46, 0.0, abs(sheenCoord.x + sheenCoord.y * 0.72 - 0.16));
          float band2 = smoothstep(0.20, 0.0, abs(sheenCoord.x + sheenCoord.y * 0.72 + 0.52));
          float glassSheen = (band1 * 0.11 + band2 * 0.06) * (0.4 + 0.6 * (1.0 - ndotv));

          vec3 L1 = normalize(vec3(0.55 + uMouse.x * 0.35, 0.85, 0.65));
          vec3 L2 = normalize(vec3(-0.75, -0.35 + uMouse.y * 0.25, 0.55));
          vec3 H1 = normalize(L1 + V);
          vec3 H2 = normalize(L2 + V);
          float spec1 = pow(max(dot(N, H1), 0.0), 40.0);
          float spec2 = pow(max(dot(N, H2), 0.0), 26.0);

          vec3 edgeTint = mix(
            vec3(0.52, 0.86, 1.0),
            vec3(0.95, 0.78, 1.0),
            smoothstep(-0.8, 1.4, N.x + N.y * 0.4)
          );

          vec3 col = vec3(0.0);
          col += edgeTint * fresnel * 0.58;
          col += vec3(0.94, 0.98, 1.0) * rimSharp * 0.82;
          col += vec3(0.84, 0.94, 1.0) * glassSheen;
          col += vec3(1.0, 0.99, 0.97) * spec1 * 0.95;
          col += vec3(0.32, 0.78, 1.0) * spec2 * 0.48;

          float pulse = 0.95 + 0.05 * sin(uTime * 1.4);
          gl_FragColor = vec4(col * pulse, 1.0);
        }
      `,
    });
    const prismFresnelMesh = new THREE.Mesh(prismGeo, prismFresnelMat);
    prismFresnelMesh.renderOrder = 5;
    prismGroup.add(prismFresnelMesh);

    // Delicate crystalline bevel edge accents
    const edgeGeo = new THREE.EdgesGeometry(prismGeo, 14);
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    prismGroup.add(new THREE.LineSegments(edgeGeo, edgeMat));

    // Delicate front chamfer rim line
    const rimPoints = [
      new THREE.Vector3(tri[0][0], tri[0][1], 0.28),
      new THREE.Vector3(tri[1][0], tri[1][1], 0.28),
      new THREE.Vector3(tri[2][0], tri[2][1], 0.28),
    ];
    const outerRimGeo = new THREE.BufferGeometry().setFromPoints(rimPoints);
    const outerRimMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    prismGroup.add(new THREE.LineLoop(outerRimGeo, outerRimMat));

    // ─── Spectral Light Beam Mesh (Real-time CPU Snell's Law) ─────────
    // White input beam (BEAM_SLICES quads) + Internal quads + Outgoing rainbow quads
    const totalQuads = BEAM_SLICES + SPECTRAL_SAMPLES * BEAM_SLICES + (SPECTRAL_SAMPLES - 1) * BEAM_SLICES;
    const maxVertices = totalQuads * 6;
    const positions = new Float32Array(maxVertices * 3);
    const colors = new Float32Array(maxVertices * 3);

    const lightGeo = new THREE.BufferGeometry();
    lightGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    lightGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const lightMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
    });

    const lightMesh = new THREE.Mesh(lightGeo, lightMat);
    lightMesh.renderOrder = 2;
    lightMesh.frustumCulled = false;
    scene.add(lightMesh);

    // ─── Subtle Dust / Starfield Specks (like vgpu.sh) ───────────────
    const starCount = 120;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 14;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      starPos[i * 3 + 2] = -1.5 - Math.random() * 4;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.018,
      transparent: true,
      opacity: 0.35,
    });
    scene.add(new THREE.Points(starGeo, starMat));

    // ─── Helper to push a colored quad into the Float32Arrays ────────
    let vIdx = 0;
    const pushQuad = (
      p0: Vec2,
      p1: Vec2,
      p2: Vec2,
      p3: Vec2,
      c0: [number, number, number],
      c1: [number, number, number],
      c2: [number, number, number],
      c3: [number, number, number],
      z = 0
    ) => {
      const verts = [
        [p0, c0],
        [p1, c1],
        [p2, c2],
        [p1, c1],
        [p3, c3],
        [p2, c2],
      ] as const;

      for (let i = 0; i < 6; i++) {
        const [p, c] = verts[i];
        const base = vIdx * 3;
        positions[base] = p[0];
        positions[base + 1] = p[1];
        positions[base + 2] = z;
        colors[base] = c[0];
        colors[base + 1] = c[1];
        colors[base + 2] = c[2];
        vIdx++;
      }
    };

    // ─── Trace Ray Path & Rebuild Light Mesh ─────────────────────────
    const updateLightOptics = (incidenceDeg: number, entryArc: number) => {
      vIdx = 0;

      // Right face: from apex (tri[0]) to bottom-right (tri[2])
      const rightFace = sub2(tri[2], tri[0]);
      // Counter-clockwise winding puts outward normal at [dx_perp = edge.y, -edge.x];
      // flip sign to point INWARD into the prism!
      const inward = norm2([rightFace[1], -rightFace[0]]);
      const dir = rotate2(inward, (-incidenceDeg * Math.PI) / 180);
      const perp: Vec2 = [-dir[1], dir[0]];

      const entryCenter = add2(tri[0], scale2(rightFace, entryArc));
      const lampDist = 8.0;
      const beamHalfWidth = 0.115;

      // 1. Incoming White Beam (Gaussian cross-section across BEAM_SLICES)
      for (let s = 0; s < BEAM_SLICES; s++) {
        const u0 = (s / BEAM_SLICES) * 2 - 1;
        const u1 = ((s + 1) / BEAM_SLICES) * 2 - 1;
        const w0 = Math.exp(-u0 * u0 * 2.0) * 3.4;
        const w1 = Math.exp(-u1 * u1 * 2.0) * 3.4;

        const o0 = add2(entryCenter, scale2(perp, u0 * beamHalfWidth));
        const o1 = add2(entryCenter, scale2(perp, u1 * beamHalfWidth));
        const lamp0 = sub2(o0, scale2(dir, lampDist));
        const lamp1 = sub2(o1, scale2(dir, lampDist));

        const hit0 = intersectTri(tri, lamp0, dir, 0.1);
        const hit1 = intersectTri(tri, lamp1, dir, 0.1);
        const e0 = hit0 ? add2(lamp0, scale2(dir, hit0.t)) : o0;
        const e1 = hit1 ? add2(lamp1, scale2(dir, hit1.t)) : o1;

        pushQuad(
          lamp0,
          lamp1,
          e0,
          e1,
          [w0 * 0.55, w0 * 0.58, w0 * 0.64],
          [w1 * 0.55, w1 * 0.58, w1 * 0.64],
          [w0, w0, w0],
          [w1, w1, w1],
          0.02
        );
      }

      // 2. Trace 48 Wavelengths across BEAM_SLICES for Internal + Outgoing Fan
      const rayResults: {
        entry: Vec2;
        exit: Vec2;
        outDir: Vec2;
        trans: number;
      }[][] = [];

      for (let w = 0; w < SPECTRAL_SAMPLES; w++) {
        const { nm } = SPECTRAL_LUT[w];
        const ior = iorAt(nm, 1.245, 0.065);
        const slicePaths: {
          entry: Vec2;
          exit: Vec2;
          outDir: Vec2;
          trans: number;
        }[] = [];

        for (let s = 0; s <= BEAM_SLICES; s++) {
          const u = (s / BEAM_SLICES) * 2 - 1;
          const o = add2(entryCenter, scale2(perp, u * beamHalfWidth));
          const lamp = sub2(o, scale2(dir, lampDist));

          const hitIn = intersectTri(tri, lamp, dir, 0.1);
          if (!hitIn) continue;

          const entryPt = add2(lamp, scale2(dir, hitIn.t));
          const transIn = fresnelTransmission(dir, hitIn.normal, 1.0, ior);
          const insideDir = refract2(dir, hitIn.normal, 1.0 / ior);
          if (!insideDir) continue;

          // Trace inside prism until exit (max 2 bounces)
          let curPt = entryPt;
          let curDir = insideDir;
          let exitPt: Vec2 | undefined;
          let outDir: Vec2 | undefined;
          let transOut = 0;

          for (let bounce = 0; bounce < 2; bounce++) {
            const hitOut = intersectTri(tri, curPt, curDir, 1e-4);
            if (!hitOut) break;
            const nextPt = add2(curPt, scale2(curDir, hitOut.t));
            const invNormal = scale2(hitOut.normal, -1); // Point inward
            const refracted = refract2(curDir, invNormal, ior);
            if (refracted) {
              exitPt = nextPt;
              outDir = refracted;
              transOut = fresnelTransmission(curDir, invNormal, ior, 1.0);
              break;
            }
            curPt = nextPt;
            curDir = reflect2(curDir, invNormal);
          }

          if (exitPt && outDir) {
            slicePaths.push({
              entry: entryPt,
              exit: exitPt,
              outDir,
              trans: transIn * transOut * Math.exp(-u * u * 1.8),
            });
          }
        }
        rayResults.push(slicePaths);
      }

      // 3. Draw Internal Beams & Outgoing Spectral Rainbow Fan
      const wallThrow = 9.5;
      const bandGain = 12.5 / SPECTRAL_SAMPLES;

      for (let w = 0; w < SPECTRAL_SAMPLES - 1; w++) {
        const rgb0 = SPECTRAL_LUT[w].rgb;
        const rgb1 = SPECTRAL_LUT[w + 1].rgb;
        const paths0 = rayResults[w];
        const paths1 = rayResults[w + 1];

        for (let s = 0; s < BEAM_SLICES; s++) {
          const p0a = paths0[s];
          const p0b = paths0[s + 1];
          const p1a = paths1[s];
          const p1b = paths1[s + 1];
          if (!p0a || !p0b || !p1a || !p1b) continue;

          // Internal bright beam inside glass (additive white-to-spectrum)
          const intGain = bandGain * 2.5;
          pushQuad(
            p0a.entry,
            p0b.entry,
            p0a.exit,
            p0b.exit,
            [rgb0[0] * intGain * p0a.trans, rgb0[1] * intGain * p0a.trans, rgb0[2] * intGain * p0a.trans],
            [rgb0[0] * intGain * p0b.trans, rgb0[1] * intGain * p0b.trans, rgb0[2] * intGain * p0b.trans],
            [rgb0[0] * intGain * p0a.trans, rgb0[1] * intGain * p0a.trans, rgb0[2] * intGain * p0a.trans],
            [rgb0[0] * intGain * p0b.trans, rgb0[1] * intGain * p0b.trans, rgb0[2] * intGain * p0b.trans],
            0.01
          );

          // Outgoing spectral fan
          const far0 = add2(p0a.exit, scale2(p0a.outDir, wallThrow));
          const far1 = add2(p1a.exit, scale2(p1a.outDir, wallThrow));

          const g0 = bandGain * 3.4 * p0a.trans;
          const g1 = bandGain * 3.4 * p1a.trans;

          pushQuad(
            p0a.exit,
            p1a.exit,
            far0,
            far1,
            [rgb0[0] * g0, rgb0[1] * g0, rgb0[2] * g0],
            [rgb1[0] * g1, rgb1[1] * g1, rgb1[2] * g1],
            [rgb0[0] * g0 * 0.48, rgb0[1] * g0 * 0.48, rgb0[2] * g0 * 0.48],
            [rgb1[0] * g1 * 0.48, rgb1[1] * g1 * 0.48, rgb1[2] * g1 * 0.48],
            0.01
          );
        }
      }

      lightGeo.setDrawRange(0, vIdx);
      lightGeo.attributes.position.needsUpdate = true;
      lightGeo.attributes.color.needsUpdate = true;
    };

    // ─── Interaction State (Matches vgpu.sh camera & lamp lerp) ───────
    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      let cx = 0;
      let cy = 0;
      if ('touches' in e && e.touches.length > 0) {
        cx = e.touches[0].clientX;
        cy = e.touches[0].clientY;
      } else if ('clientX' in e) {
        cx = e.clientX;
        cy = e.clientY;
      }
      targetMouseX = (cx / window.innerWidth) * 2 - 1;
      targetMouseY = -(cy / window.innerHeight) * 2 + 1;
    };

    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handlePointerMove, { passive: true });

    // Initial calculation
    updateLightOptics(59, 0.44);
    let lastOpticsX = 0;
    let lastOpticsY = 0;

    // ─── Animation Loop ──────────────────────────────────────────────
    let clockTime = 0;
    let lastFrame = performance.now();
    const animate = (now = performance.now()) => {
      animationFrameId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;
      if (!activeRef.current || document.hidden) return;

      // Real frame time so 120Hz screens don't run the shimmer at double speed.
      clockTime += dt;
      // Smooth exponential damping
      currentMouseX += (targetMouseX - currentMouseX) * 0.08;
      currentMouseY += (targetMouseY - currentMouseY) * 0.08;

      fresnelUniforms.uMouse.value.set(currentMouseX, currentMouseY);
      fresnelUniforms.uTime.value = clockTime;

      // Subtle 3.5 degree camera orbit to reveal prism bevel depth (vgpu.sh exact spec)
      const maxOrbitRad = THREE.MathUtils.degToRad(3.5);
      camera.position.x = Math.sin(currentMouseX * maxOrbitRad) * baseCamZ;
      camera.position.y = Math.sin(currentMouseY * maxOrbitRad) * baseCamZ;
      camera.position.z = baseCamZ;
      camera.lookAt(0, 0, 0);

      // Recompute CPU Snell raytrace only when pointer meaningfully changes
      if (Math.abs(currentMouseX - lastOpticsX) > 0.00035 || Math.abs(currentMouseY - lastOpticsY) > 0.00035) {
        lastOpticsX = currentMouseX;
        lastOpticsY = currentMouseY;
        const incidence = 59 - currentMouseY * 14;
        const entryArc = Math.min(0.68, Math.max(0.28, 0.44 - currentMouseX * 0.14));
        updateLightOptics(incidence, entryArc);
      }

      renderer.render(scene, camera);
    };

    animate();

    // ─── Resize Handler ──────────────────────────────────────────────
    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      const na = nw / Math.max(1, nh);
      baseCamZ = getResponsiveCamZ(na);
      camera.aspect = na;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, nw < 768 ? 1.25 : 1.5));
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);

      renderer.dispose();
      envRT.dispose();
      bgGlowGeo.dispose();
      bgGlowMat.dispose();
      bgGlowTex.dispose();
      prismGeo.dispose();
      outerRimGeo.dispose();
      outerRimMat.dispose();
      glassBackMat.dispose();
      glassMat.dispose();
      prismFresnelMat.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
      lightGeo.dispose();
      lightMat.dispose();
      starGeo.dispose();
      starMat.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className={className}
      style={{
        width: '100%',
        height: '100%',
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        ...style,
      }}
    />
  );
};

export default PrismHeroScene;
