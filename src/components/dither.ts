// Shared renderer for the archive's canvases: draw a scene in greys, with pure red
// standing in for the accent, then print it through a halftone screen. Dots sit on staggered rows, grow and brighten
// with the tone, and merge to solid ink in the highlights.
const VERT = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;
const FRAG = `precision highp float;
uniform sampler2D tone; uniform vec2 size; uniform float top;
const float PITCH = 3.2;
float hash(vec2 c) { return fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 px = vec2(gl_FragCoord.x, top - gl_FragCoord.y);
  float row = floor(px.y / PITCH), shift = mod(row, 2.0) * 0.5;
  vec2 cell = vec2(floor(px.x / PITCH - shift), row);
  vec2 mid = (cell + vec2(0.5 + shift, 0.5)) * PITCH;
  vec3 c = texture2D(tone, mid / size).rgb;
  float t = max(c.r, c.g);
  t = clamp(t + (hash(cell) - 0.5) * 0.2 * smoothstep(0.03, 0.3, t), 0.0, 1.0);
  vec2 reach = clamp(vec2(PITCH * (0.16 + 0.42 * pow(t, 0.8)) + 0.5) - abs(px - mid), 0.0, 1.0);
  float ink = reach.x * reach.y * clamp(t * 2.2, 0.0, 1.0) * step(0.025, t);
  vec3 hue = c.r > c.g * 1.5 + 0.01 ? vec3(1.0, 0.898, 0.0) : vec3(0.835, 0.843, 0.827);
  gl_FragColor = vec4(hue * ink, ink);
}`;

function press() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { antialias: false });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, code); gl.compileShader(sh); gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const size = gl.getUniformLocation(prog, 'size'), top = gl.getUniformLocation(prog, 'top');
  return (tone: HTMLCanvasElement, w: number, h: number) => {
    if (gl.isContextLost()) return null;
    if (canvas.width < w || canvas.height < h) { canvas.width = Math.max(canvas.width, w); canvas.height = Math.max(canvas.height, h); }
    gl.viewport(0, canvas.height - h, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(size, w, h); gl.uniform1f(top, canvas.height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tone);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return canvas;
  };
}
let print: ReturnType<typeof press> | undefined; // one GPU context serves every canvas

/** Print `tone` (1 pixel per CSS pixel) onto `out` at twice that. Without WebGL the plain greys show. */
export function halftone(out: HTMLCanvasElement, tone: HTMLCanvasElement) {
  const w = tone.width * 2, h = tone.height * 2;
  if (out.width !== w || out.height !== h) { out.width = w; out.height = h; }
  const ctx = out.getContext('2d')!;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  print ??= press();
  const ink = print?.(tone, w, h);
  if (ink) ctx.drawImage(ink, 0, 0, w, h, 0, 0, w, h);
  else ctx.drawImage(tone, 0, 0, w, h);
  return ctx;
}

export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Repeatable 0..1 noise, so a scene looks the same on every visit. */
export const rnd = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const lat = (x: number, y: number) => rnd(x * 1.7 + y * 57.3);
const smooth = (x: number, y: number) => {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (lat(i, j) * (1 - a) + lat(i + 1, j) * a) * (1 - b) + (lat(i, j + 1) * (1 - a) + lat(i + 1, j + 1) * a) * b;
};
/** Cloudy 0..1 noise for stone and soil. */
export const cloud = (x: number, y: number) => smooth(x, y) * 0.55 + smooth(x * 2.1 + 9, y * 2.1) * 0.3 + smooth(x * 4.3, y * 4.3 + 5) * 0.15;

/** Run `frame` at about 30fps while the canvas is on screen; stops when it returns false. */
export function loop(canvas: HTMLCanvasElement, frame: (t: number) => boolean) {
  let on = false, raf = 0, last = 0;
  const tick = (t: number) => {
    raf = 0;
    if (!on) return;
    if (t - last > 30) {
      last = t;
      if (!frame(t)) return;
    }
    raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (on && !raf) raf = requestAnimationFrame(tick); };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; wake(); }).observe(canvas);
  return wake;
}
