/**
 * A full-screen curtain drawn in one fragment shader: ink spreads across the
 * frame as halftone dots, a burning noise front or a liquid flood of the next
 * scene's colour, holds, then recedes to reveal the next scene. Rendered at reduced resolution
 * (the pattern is soft or dotted, so the upscale is invisible) and only while a
 * dissolve is on screen.
 */

export type DissolvePattern = 'halftone' | 'burn' | 'liquid';

const VERT = `
attribute vec2 p;
varying vec2 vUv;
void main() { vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
precision mediump float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uCover;   // 0 = clear, 1 = fully inked (closing half)
uniform float uReveal;  // 0 = fully inked, 1 = clear (opening half)
uniform float uMode;    // 0 halftone, 1 burn, 2 liquid
uniform vec3 uInk;
uniform vec3 uEdge;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}

void main() {
  vec2 frag = vUv * uRes;
  float aspect = uRes.x / uRes.y;
  vec2 uv = vec2(vUv.x * aspect, vUv.y);

  // Closing and opening sweep along different fields, so the reveal never
  // retraces the cover: closing runs from the lower left, opening from the centre.
  float fieldIn = fbm(uv * 2.4) * 0.55 + (1.0 - vUv.y) * 0.25 + vUv.x * 0.2;
  float fieldOut = fbm(uv * 2.4 + 7.3) * 0.5 + length(vUv - 0.5) * 0.7;

  float inked;
  float edge = 0.0;
  if (uMode < 0.5) {
    // Halftone: a 14px dot grid whose dot radius grows with the local coverage.
    float cell = 14.0;
    vec2 c = mod(frag, cell) - cell * 0.5;
    float d = length(c) / (cell * 0.72);
    float cover = clamp(uCover * 1.9 - fieldIn, 0.0, 1.0);
    float reveal = clamp(uReveal * 1.9 - fieldOut, 0.0, 1.0);
    float r = cover * (1.0 - reveal);
    inked = smoothstep(r + 0.04, r - 0.04, d);
    edge = (r > 0.02 && r < 0.6) ? 0.18 * (1.0 - r) : 0.0;
  } else if (uMode > 1.5) {
    // Liquid: the next scene's colour wells up from the vanishing point and
    // floods outward along a warped, slowly churning front. No edge colour;
    // once it has covered the frame it simply lets go over the next scene.
    vec2 c = vec2(0.5 * aspect, 0.5);
    vec2 w = vec2(fbm(uv * 2.2 + uCover * 1.6), fbm(uv * 2.2 + 5.2 - uCover * 1.3)) - 0.5;
    vec2 q = uv + w * 0.32;
    float field = length(q - c) / (0.62 * aspect) + (fbm(uv * 3.1 - uCover) - 0.5) * 0.22;
    float t = uCover * 1.45 - 0.08;
    inked = smoothstep(field - 0.035, field + 0.035, t) * (1.0 - uReveal);
  } else {
    // Burn: a noise front with a hot edge just ahead of the ink.
    float tIn = uCover * 1.25 - 0.1;
    float tOut = 1.15 - uReveal * 1.3;
    float a = smoothstep(fieldIn - 0.015, fieldIn + 0.015, tIn);
    float b = smoothstep(fieldOut - 0.015, fieldOut + 0.015, tOut);
    inked = min(a, b);
    float bandIn = smoothstep(0.028, 0.0, abs(fieldIn - tIn)) * step(0.001, uCover) * step(uReveal, 0.001);
    float bandOut = smoothstep(0.028, 0.0, abs(fieldOut - tOut)) * step(0.001, uReveal);
    edge = max(bandIn, bandOut);
  }

  vec3 col = mix(uEdge, uInk, inked);
  float alpha = max(inked, edge);
  gl_FragColor = vec4(col, alpha);
}
`;

export class DissolveCurtain {
  private gl: WebGLRenderingContext;
  private canvas: HTMLCanvasElement;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  private mode: number;
  private onResize = () => this.resize();

  constructor(canvas: HTMLCanvasElement, pattern: DissolvePattern) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl', { premultipliedAlpha: false, alpha: true, antialias: false });
    if (!gl) throw new Error('WebGL unavailable');
    this.gl = gl;
    this.mode = pattern === 'burn' ? 1 : pattern === 'liquid' ? 2 : 0;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`Dissolve shader: ${gl.getShaderInfoLog(s)}`);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(`Dissolve program: ${gl.getProgramInfoLog(prog)}`);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    for (const name of ['uRes', 'uCover', 'uReveal', 'uMode', 'uInk', 'uEdge']) {
      this.uniforms[name] = gl.getUniformLocation(prog, name);
    }
    // The liquid floods in the manifesto's blue, so the hand-over has no seam.
    if (this.mode === 2) gl.uniform3f(this.uniforms.uInk, 14 / 255, 42 / 255, 1.0);
    else gl.uniform3f(this.uniforms.uInk, 0.02, 0.02, 0.024);
    // Halftone edges print in lime; the burn edge glows warm, like film catching.
    if (this.mode === 0) gl.uniform3f(this.uniforms.uEdge, 0.92, 1.0, 0.0);
    else if (this.mode === 1) gl.uniform3f(this.uniforms.uEdge, 1.0, 0.55, 0.16);
    else gl.uniform3f(this.uniforms.uEdge, 14 / 255, 42 / 255, 1.0);
    gl.uniform1f(this.uniforms.uMode, this.mode);

    this.resize();
    window.addEventListener('resize', this.onResize);
  }

  private resize() {
    // Half resolution is plenty: the pattern is dots or a soft front.
    const scale = Math.min(window.devicePixelRatio || 1, 2) * 0.5;
    const w = Math.round(this.canvas.clientWidth * scale);
    const h = Math.round(this.canvas.clientHeight * scale);
    this.canvas.width = w;
    this.canvas.height = h;
    this.gl.viewport(0, 0, w, h);
    // The halftone grid is set in CSS pixels, so the dots keep their size at any DPR.
    this.gl.uniform2f(this.uniforms.uRes, w / scale, h / scale);
  }

  /** t in 0..1: the first half inks the frame, the second half clears it. */
  render(t: number) {
    const gl = this.gl;
    gl.uniform1f(this.uniforms.uCover, Math.min(1, t * 2));
    gl.uniform1f(this.uniforms.uReveal, Math.max(0, t * 2 - 1));
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** Fully transparent: nothing is drawn (uCover = 0 is not guaranteed clear in the liquid pattern). */
  clear() {
    const gl = this.gl;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  destroy() {
    window.removeEventListener('resize', this.onResize);
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
