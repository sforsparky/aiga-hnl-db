import { cloud, halftone, loop, rnd, still } from './dither';

export interface Sheet { title: string; by: string; top: boolean; href: string }
export interface Plot { year: string; sheets: Sheet[] }

const grey = (v: number) => `rgb(${v},${v},${v})`;
const HOT = 'rgb(255,0,0)'; // the halftone prints pure red in the accent colour

/**
 * A time capsule in layered ground, one layer per show, lined up with the year links in `rail`.
 * Picking a year fills the capsule with that show's awards, one sheet each, to point at and open.
 * `plots` run top to bottom, newest first.
 */
export function capsule(canvas: HTMLCanvasElement, rail: HTMLElement, tip: HTMLElement, plots: Plot[], open: (s: Sheet) => void) {
  const tone = document.createElement('canvas'), c = tone.getContext('2d')!;
  const ground = document.createElement('canvas');
  const calm = still();
  let w = 0, h = 0, sel = 0, since = 0;
  let mouse: [number, number] | null = null;
  // Set by layout(): capsule centre, half length, radius, lid gap, and the window's box and grid.
  let tall = false, left = 0, cx = 0, cy = 0, L = 0, R = 0, gap = 0, cols = 0, rows = 0;
  let win = { x: 0, y: 0, w: 0, h: 0 };

  function layout() {
    left = rail.offsetLeft + rail.offsetWidth;
    tall = w < 700; // a narrow screen stands the capsule on end
    if (tall) {
      R = Math.min(98, (w - left) / 2 - 18); L = h / 2 - R - 32; gap = 22;
      cx = left + (w - left) / 2; cy = h / 2 + gap / 2;
      win = { x: cx - R * 0.8, y: cy - L + 20, w: R * 1.6, h: L * 2 - 40 };
    } else {
      const s = Math.min(1, (w - left - 60) / 790);
      L = 250 * s; R = 118 * s; gap = 30 * s;
      cx = Math.min(Math.max(w * 0.6, left + (w - left) / 2), w - 398 * s - 24); cy = h * 0.52;
      win = { x: cx - L + 28 * s, y: cy - R * 0.8, w: L * 2 - 60 * s, h: R * 1.6 };
    }
    const most = Math.max(...plots.map((p) => p.sheets.length));
    cols = 1;
    while (cols * Math.floor(win.h / ((win.w / cols) * 1.3)) < most) cols++; // cells a little taller than wide
    rows = Math.ceil(most / cols);
  }
  // Nearly level: a long, slight lean plus a fine rough edge.
  const edge = (x: number, k: number) => (h * k) / plots.length + (k ? (cloud(x / 320, k * 7) - 0.5) * 9 + (cloud(x / 7, k * 13) - 0.5) * 3.5 : 0);

  function dig() {
    ground.width = w; ground.height = h;
    const g = ground.getContext('2d')!;
    // Texture is worked out at half size, which the halftone hides.
    const hw = Math.ceil(w / 2), hh = Math.ceil(h / 2), img = g.createImageData(hw, hh);
    for (let x = 0; x < hw; x++) {
      let k = 0;
      const e = plots.map((_, i) => edge(x * 2, i + 1));
      for (let y = 0; y < hh; y++) {
        while (k < plots.length - 1 && y * 2 > e[k]) k++;
        const v = Math.max(3, (cloud((x * 2) / (k % 2 ? 16 : 48), (y * 2) / (k % 3 ? 4 : 9) + k * 20) - 0.24) * (k % 2 ? 120 : 190) * (1 - k * 0.05));
        img.data.set([v, v, v, 255], (y * hw + x) * 4);
      }
    }
    const small = document.createElement('canvas');
    small.width = hw; small.height = hh;
    small.getContext('2d')!.putImageData(img, 0, 0);
    g.drawImage(small, 0, 0, hw * 2, hh * 2);
    g.strokeStyle = grey(125); g.lineWidth = 2;
    for (let k = 1; k < plots.length; k++) {
      g.beginPath();
      for (let x = 0; x <= w; x += 3) g.lineTo(x, edge(x, k));
      g.stroke();
    }
    const span = w - left;
    for (let i = 0; i < span / 18; i++) { // pebbles
      const x = left + rnd(i) * span, y = 24 + rnd(i + 70) * (h - 40), r = 3 + rnd(i + 140) * 10;
      const f = g.createRadialGradient(x - r * 0.4, y - r * 0.5, 0, x, y, r * 1.2);
      f.addColorStop(0, grey(210)); f.addColorStop(1, grey(20));
      g.fillStyle = f; g.beginPath(); g.ellipse(x, y, r * 1.3, r, rnd(i + 9) * 3, 0, 7); g.fill();
    }
    g.strokeStyle = grey(150);
    for (let i = 0; i < span / 42; i++) { // roots
      let x = left + rnd(i + 300) * span, y = 0;
      g.lineWidth = 0.8 + rnd(i) * 1.6; g.beginPath(); g.moveTo(x, y);
      for (let s = 0; s < 6 + rnd(i + 2) * 9; s++) g.lineTo((x += (rnd(i * 31 + s) - 0.5) * 15), (y += 6));
      g.stroke();
    }
    // A dark pocket, so the capsule stands clear of the ground.
    g.save(); g.translate(cx, cy); if (tall) g.rotate(-Math.PI / 2);
    g.shadowColor = '#000'; g.shadowBlur = 28; g.fillStyle = '#000';
    g.beginPath(); g.roundRect(-L - R - 12, -R - 12, (L + R) * 2 + gap + 24, R * 2 + 24, R); g.fill();
    g.restore();
  }

  const place = (i: number, now: number): [number, number, number] => {
    const gw = (win.w - 14) / cols, gh = (win.h - 12) / rows;
    const k = calm ? 1 : Math.max(0, Math.min(1, (now - since) / 385 - i * 0.018)), e = 1 - (1 - k) ** 3;
    return [win.x + 7 + ((i % cols) + 0.5) * gw, win.y + 6 + (Math.floor(i / cols) + 0.5) * gh + (1 - e) * 26 + (calm ? 0 : Math.sin(now / 700 + i) * 0.9), k];
  };
  const pointAt = (now: number) => {
    if (!mouse) return -1;
    let best = -1, d = (win.w / cols) * 0.62;
    plots[sel].sheets.forEach((_, i) => {
      const [x, y, k] = place(i, now), q = Math.hypot(x - mouse![0], y - mouse![1]);
      if (k > 0.9 && q < d) (d = q), (best = i);
    });
    return best;
  };

  function draw(now: number) {
    if (!w) return;
    const { sheets } = plots[sel];
    c.drawImage(ground, 0, 0);
    // A thread from the chosen layer to the capsule.
    const end = cx - (tall ? R : L + R) + 4;
    c.strokeStyle = HOT; c.lineWidth = 2.5; c.beginPath();
    for (let x = left; x <= end; x += 3) {
      const u = (x - left) / (end - left);
      c.lineTo(x, edge(x, sel + 0.5) * (1 - u) + cy * u + (calm ? 0 : Math.sin(x / 13 - now / 250) * 2));
    }
    c.stroke();
    c.save(); c.translate(cx, cy); if (tall) c.rotate(-Math.PI / 2);
    const metal = c.createLinearGradient(0, -R, 0, R);
    for (const [at, v] of [[0, 70], [0.16, 235], [0.3, 255], [0.52, 130], [0.86, 34], [1, 90]]) metal.addColorStop(at, grey(v));
    const glow = c.createRadialGradient(L + gap / 2, 0, 4, L + gap / 2, 0, R * 1.9);
    glow.addColorStop(0, '#fff'); glow.addColorStop(1, '#fff0');
    c.fillStyle = glow; c.fillRect(L - R * 2, -R * 2, R * 4 + gap, R * 4);
    c.fillStyle = '#fff'; c.fillRect(L - 2, -R * 0.94, gap + 4, R * 1.88);
    c.fillStyle = metal;
    c.beginPath(); c.moveTo(L, -R); c.lineTo(-L, -R); c.arc(-L, 0, R, -Math.PI / 2, Math.PI / 2, true); c.lineTo(L, R); c.closePath(); c.fill();
    c.beginPath(); c.arc(L + gap, 0, R * 1.04, -Math.PI / 2, Math.PI / 2); c.closePath(); c.fill();
    c.fillStyle = '#000';
    for (const x of [-L + 4, -L + 12, L - 10, L - 18]) c.fillRect(x, -R, 2, R * 2);
    c.restore();
    c.fillStyle = '#000'; c.strokeStyle = '#fff'; c.lineWidth = 2;
    c.beginPath(); c.roundRect(win.x, win.y, win.w, win.h, 10); c.fill(); c.stroke();

    const pw = (win.w / cols) * 0.62, ph = (win.h / rows) * 0.76, near = pointAt(now);
    sheets.forEach((s, i) => {
      const [x, y, k] = place(i, now);
      if (k <= 0) return;
      c.save(); c.translate(x, y); c.rotate((rnd(i + sel * 9) - 0.5) * 0.34 + (1 - k) * 0.8);
      if (i === near) c.scale(1.35, 1.35);
      c.fillStyle = i === near ? '#000' : 'transparent'; c.fillRect(-pw / 2 - 2, -ph / 2 - 2, pw + 4, ph + 4);
      c.fillStyle = s.top || i === near ? HOT : grey(240); c.fillRect(-pw / 2, -ph / 2, pw, ph);
      c.fillStyle = '#000';
      for (let r = 0; r < 4; r++) c.fillRect(-pw / 2 + 3, -ph / 2 + ph * (0.17 + r * 0.2), (pw - 6) * (0.5 + rnd(i * 7 + r) * 0.5), 1.4);
      c.restore();
    });
    if (!sheets.length) { // a lost list leaves an empty outline
      c.strokeStyle = HOT; c.setLineDash([7, 6]);
      c.strokeRect(win.x + win.w / 2 - 22, win.y + win.h / 2 - 29, 44, 58); c.setLineDash([]);
    }
    halftone(canvas, tone);
    label(near, now);
  }
  function label(i: number, now: number) {
    tip.hidden = i < 0;
    canvas.style.cursor = i < 0 ? '' : 'pointer';
    if (i < 0) return;
    const s = plots[sel].sheets[i], [x, y] = place(i, now);
    if (tip.dataset.i !== `${sel}.${i}`) {
      tip.dataset.i = `${sel}.${i}`;
      tip.replaceChildren(Object.assign(document.createElement('b'), { textContent: s.title }), s.by);
    }
    const up = y > h / 2 ? y - tip.offsetHeight - 24 : y + 24;
    tip.style.translate = `${Math.max(8, Math.min(w - tip.offsetWidth - 8, x - tip.offsetWidth / 2))}px ${up}px`;
  }

  const wake = loop(canvas, (t) => (draw(t), !calm));
  const refresh = () => (calm ? draw(performance.now()) : wake());
  const at = (e: MouseEvent) => {
    const b = canvas.getBoundingClientRect();
    mouse = [e.clientX - b.left, e.clientY - b.top];
  };
  canvas.addEventListener('pointermove', (e) => (at(e), refresh()));
  canvas.addEventListener('pointerleave', () => ((mouse = null), refresh()));
  canvas.addEventListener('click', (e) => {
    at(e);
    const i = pointAt(performance.now());
    if (i >= 0) open(plots[sel].sheets[i]);
  });
  new ResizeObserver(() => {
    if (!canvas.clientWidth || (w === canvas.clientWidth && h === canvas.clientHeight)) return;
    w = tone.width = canvas.clientWidth; h = tone.height = canvas.clientHeight;
    layout(); dig(); draw(performance.now());
  }).observe(canvas);

  return (year: string) => {
    const i = plots.findIndex((p) => p.year === year);
    if (i < 0 || i === sel) return;
    sel = i; since = performance.now(); mouse = null;
    refresh();
  };
}
