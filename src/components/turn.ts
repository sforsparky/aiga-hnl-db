// The book reader. Only the pages near the open ones are loaded, and a single sheet does all the turning: a row of
// hinged strips, so it bends like paper. On an upright phone the same book is shown one page at a time.
import { still } from './dither';

const STRIPS = 18, BEND = 42, TIME = 850;
type Page = HTMLImageElement | HTMLCanvasElement;

export function turn(root: HTMLElement) {
  const { dir, pages, gap, says } = root.dataset as Record<string, string>;
  const after = Number(gap), total = Number(pages) + (after ? 1 : 0), last = total - 1, spreads = total / 2;
  const one = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const book = one('.leaves'), left = one('.page.l'), right = one('.page.r'), sheet = one('.leaf');
  const range = one<HTMLInputElement>('.place'), number = one<HTMLInputElement>('.number'), word = number.previousSibling as Text, heard = one('[role=status]');
  const prev = one<HTMLButtonElement>('.back-one'), next = one<HTMLButtonElement>('.on-one'), first = one<HTMLButtonElement>('.first-one'), final = one<HTMLButtonElement>('.last-one');
  const upright = matchMedia('(max-width: 900px) and (orientation: portrait)');

  // ---------- pages, counted from 0: even ones are on the right, and spread s is pages 2s-1 and 2s ----------
  const file = (i: number) => (after && i > after ? i : i + 1); // the slip has no file
  const slip = (i: number) => after > 0 && i === after;
  const held = new Map<number, Promise<Page | null>>(), ready = new Map<number, Page>();
  const cover = right.querySelector('img')!; // the page arrives with this one in place
  held.set(0, cover.decode().then(() => { ready.set(0, cover); return cover; }).catch(() => { held.delete(0); return null; }));
  function note() {
    const c = document.createElement('canvas'), g = c.getContext('2d')!;
    c.height = 1600; c.width = 1600 * Number(getComputedStyle(root).getPropertyValue('--ratio'));
    g.fillStyle = '#efece4'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#0b0a0a'; g.textAlign = 'center'; g.font = '44px "Sometype Mono Variable", monospace';
    g.fillText(says, c.width / 2, 800, c.width - 160);
    return c;
  }
  function load(i: number) {
    if (i < 0 || i > last) return Promise.resolve(null);
    if (!held.has(i)) {
      const img = new Image();
      img.src = `${dir}${file(i)}.webp`;
      img.alt = '';
      img.draggable = false;
      held.set(i, (slip(i) ? document.fonts.ready.then(note) : img.decode().then(() => img)).then((p) => {
        if (held.has(i)) ready.set(i, p);
        return p;
      }).catch(() => { held.delete(i); return null; })); // stays blank paper, and is asked for again next time
    }
    return held.get(i)!;
  }

  // ---------- stops: every spread, or every page when only one fits ----------
  let single = upright.matches;
  const end = () => (single ? last : spreads);
  const spreadOf = (stop: number) => (single ? Math.ceil(stop / 2) : stop);
  const near = (stop: number) => { const s = spreadOf(stop); return [2 * s - 1, 2 * s]; };
  /** How far the book sits from center, in page widths, to put what is open in the middle. */
  const lean = (stop: number) => (single ? (stop % 2 ? 0.5 : -0.5) : stop === 0 ? -0.5 : stop === spreads ? 0.5 : 0);
  const name = (stop: number) => {
    const [a, b] = single ? [stop, stop] : near(stop);
    if (slip(a) || slip(b)) return `${a === b ? '' : `Page ${file(slip(a) ? b : a)}. `}${says}`;
    if (b <= 0) return 'Front Cover';
    if (a >= last) return 'Back Cover';
    return `${a === b ? `Page ${file(a)}` : `Pages ${file(a)} and ${file(b)}`} of ${pages}`;
  };

  /** Fill in the page box: "4–5" for a spread. Typing over it goes by the first number. */
  function show(stop: number) {
    const open = (single ? [stop] : near(stop)).filter((i) => i >= 0 && i <= last && !slip(i)).map(file);
    number.value = open.join('–');
    word.data = open[1] ? 'Pages ' : 'Page ';
    range.setAttribute('aria-valuetext', name(stop));
  }

  // ---------- the sheet ----------
  const strips: { el: HTMLElement; front: HTMLCanvasElement; back: HTMLCanvasElement }[] = [];
  for (let k = 0, host = sheet; k < STRIPS; k++) {
    const el = document.createElement('div'), front = document.createElement('canvas'), back = document.createElement('canvas');
    back.className = 'back';
    el.append(front, back);
    host.append(el);
    if (!k) el.style.width = `${100 / STRIPS}%`; // the rest are as wide as the one they hang from
    strips.push({ el, front, back });
    host = el;
  }
  function print(side: 'front' | 'back', page: Page | undefined) {
    // a picture already on the page reports the size it is shown at, so ask for its own
    const [wide, tall] = page instanceof HTMLImageElement ? [page.naturalWidth, page.naturalHeight] : [page?.width ?? 0, page?.height ?? 0];
    const scale = Math.min(devicePixelRatio, 2), h = Math.round(right.clientHeight * scale), w = Math.ceil((right.clientWidth * scale) / STRIPS);
    strips.forEach((s, k) => {
      const c = s[side], g = c.getContext('2d')!, slice = side === 'front' ? k : STRIPS - 1 - k; // the back is seen from behind
      c.width = w; c.height = h;
      g.fillStyle = '#efece4'; g.fillRect(0, 0, w, h);
      if (page) g.drawImage(page, (slice * wide) / STRIPS, 0, wide / STRIPS, tall, 0, 0, w, h);
    });
  }
  const lay = (slot: HTMLElement, i: number) => {
    slot.hidden = i < 0 || i > last;
    const page = ready.get(i) ?? (i ? undefined : cover); // the cover stays put while it loads
    if (slot.firstChild !== (page ?? null)) slot.replaceChildren(...(page ? [page] : []));
  };
  const stacks = (s: number) => { book.style.setProperty('--l', String(s / spreads)); book.style.setProperty('--r', String(1 - s / spreads)); };

  let at = 0, goal = 0, move: { lo: number; hi: number; flips: boolean } | null = null, frame = 0, asked = 0;
  function rest() {
    cancelAnimationFrame(frame);
    move = null;
    sheet.hidden = true;
    const [a, b] = near(at);
    lay(left, a); lay(right, b);
    stacks(spreadOf(at));
    book.style.setProperty('--lean', String(lean(at)));
    book.style.setProperty('--shade', '0');
    range.max = String(end()); range.value = String(at);
    show(at);
    first.disabled = prev.disabled = at === 0; final.disabled = next.disabled = at === end();
    history.replaceState(null, '', at ? `#${single ? at + 1 : near(at)[0] + 1}` : location.pathname);
    for (const i of held.keys()) if (Math.abs(i - b) > 7) { held.delete(i); ready.delete(i); }
    for (const i of [a, b, b + 1, b + 2, a - 1, a - 2]) load(i).then(() => { if (!move && near(at).includes(i)) { lay(left, near(at)[0]); lay(right, near(at)[1]); } });
  }
  /** Set the book up to move between two stops. `lo` comes first in the book, whichever way it is going. */
  function begin(to: number) {
    const lo = Math.min(at, to), hi = Math.max(at, to), flips = spreadOf(lo) !== spreadOf(hi);
    move = { lo, hi, flips };
    if (!flips) return;
    const [a, b] = near(lo), [c, d] = near(hi);
    print('front', ready.get(b)); print('back', ready.get(c));
    lay(left, a); lay(right, d);
    sheet.hidden = false;
  }
  /** Draw the move `t` of the way from `lo` to `hi`. */
  function pose(t: number) {
    const { lo, hi, flips } = move!;
    book.style.setProperty('--lean', String(lean(lo) + (lean(hi) - lean(lo)) * t));
    if (!flips) return;
    stacks(spreadOf(lo) + (spreadOf(hi) - spreadOf(lo)) * t);
    const lift = Math.sin(Math.PI * t), bend = BEND * lift, step = (2 * bend) / (STRIPS - 1);
    book.style.setProperty('--shade', lift.toFixed(3));
    strips.forEach(({ el }, k) => {
      const angle = 180 * t - bend + k * step;
      el.style.transform = `rotateY(${-(k ? step : angle)}deg)`;
      el.style.setProperty('--dark', (0.42 * Math.sin((Math.min(Math.max(angle, 0), 180) * Math.PI) / 180)).toFixed(3));
    });
  }
  const settle = (stop: number) => { at = stop; rest(); };
  /** Finish from `t`, going to whichever stop was chosen. */
  function play(t: number, to: number) {
    const target = to === move!.hi ? 1 : 0, from = t, ms = Math.max(180, TIME * pace * (move!.flips ? 1 : 0.4) * Math.abs(target - from)), start = performance.now();
    const held = from > 0 && from < 1; // let go mid-turn: no slow start
    const step = (now: number) => {
      const x = Math.min((now - start) / ms, 1), e = held ? 1 - (1 - x) ** 3 : x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
      pose(from + (target - from) * e);
      if (x < 1) frame = requestAnimationFrame(step); else settle(to);
    };
    frame = requestAnimationFrame(step);
  }
  async function go(stop: number) {
    if (drag?.on) return;
    goal = Math.min(Math.max(stop, 0), end());
    const mine = ++asked, to = goal;
    if (to === at && !move) return;
    await Promise.all(near(to).map(load));
    if (mine !== asked) return;
    if (move) settle(landing);
    heard.textContent = name(to);
    if (to === at) return;
    if (still()) return settle(to);
    landing = to;
    begin(to);
    play(at < to ? 0 : 1, to);
  }
  let landing = 0, pace = 1;

  prev.addEventListener('click', () => go(goal - 1));
  next.addEventListener('click', () => go(goal + 1));
  first.addEventListener('click', () => go(0));
  final.addEventListener('click', () => go(end()));
  number.addEventListener('focus', () => number.select());
  one('form').addEventListener('submit', (e) => { e.preventDefault(); number.blur(); }); // leaving the box is what turns the page
  number.addEventListener('change', () => {
    const page = Math.min(parseInt(number.value), Number(pages)), i = after && page > after ? page : page - 1;
    if (page > 0) go(single ? i : Math.ceil(i / 2));
    if (!(page > 0) || goal === at) show(at);
  });
  range.addEventListener('input', () => show(Number(range.value)));
  range.addEventListener('change', () => go(Number(range.value)));
  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || (e.target as Element).closest('input, dialog, .mega') || document.querySelector('dialog[open]')) return;
    const to = { ArrowLeft: goal - 1, ArrowRight: goal + 1, PageUp: goal - 1, PageDown: goal + 1, Home: 0, End: end() }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    go(to);
  });

  /** Close the book, a little quicker than reading pace. Gives up waiting if a page never loads. */
  async function shut() {
    pace = 0.7;
    go(0);
    const start = performance.now();
    while ((at || move) && performance.now() - start < 2500) await new Promise((ok) => setTimeout(ok, 16));
    pace = 1;
    if (at || move) settle(0);
  }

  // ---------- drag a page across, or tap a side ----------
  let drag: { id: number; x: number; y: number; on: boolean; t: number; to: number; v: number; px: number; pt: number } | null = null;
  const stage = one('.stage');
  stage.addEventListener('pointerdown', (e) => {
    if (e.button || !e.isPrimary || move || (visualViewport?.scale ?? 1) > 1.01) return; // zoomed in, a finger pans
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false, t: 0, to: at, v: 0, px: e.clientX, pt: e.timeStamp };
  });
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerId !== drag?.id) return;
    const dx = e.clientX - drag.x;
    if (!drag.on) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - drag.y)) return;
      const to = at + (dx < 0 ? 1 : -1);
      if (to < 0 || to > end() || still()) return;
      const needs = [...near(at), ...near(to)].filter((i) => i >= 0 && i <= last && !ready.has(i));
      if (needs.length) { needs.forEach(load); return; } // never turn a blank page: the next move tries again
      asked++; // drops a turn still waiting for its pages
      drag.on = true; drag.to = to;
      stage.setPointerCapture(e.pointerId);
      begin(to);
    }
    const far = Math.min(Math.max((drag.to > at ? -dx : dx) / (right.clientWidth * (single ? 1 : 1.7)), 0), 1);
    drag.v = (e.clientX - drag.px) / Math.max(e.timeStamp - drag.pt, 1); drag.px = e.clientX; drag.pt = e.timeStamp;
    drag.t = drag.to > at ? far : 1 - far;
    pose(drag.t);
  });
  const drop = (e: PointerEvent) => {
    if (e.pointerId !== drag?.id) return;
    const d = drag, done = d.to > at ? d.t : 1 - d.t, along = d.to > at ? -d.v : d.v;
    drag = null;
    if (d.on) {
      const to = e.type === 'pointerup' && (along > 0.35 || (done > 0.4 && along > -0.2)) ? d.to : at;
      goal = landing = to;
      if (to !== at) heard.textContent = name(to);
      play(d.t, to);
    } else if (e.type === 'pointerup' && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) {
      const box = stage.getBoundingClientRect();
      go(goal + (e.clientX > box.left + box.width / 2 ? 1 : -1));
    }
  };
  stage.addEventListener('pointerup', drop);
  stage.addEventListener('pointercancel', drop);

  // ---------- opening place, and turning the phone ----------
  const open = (page: number) => { goal = landing = Math.min(Math.max(single ? page : Math.ceil(page / 2), 0), end()); settle(goal); };
  upright.addEventListener('change', () => {
    const page = single ? at : Math.max(near(at)[0], 0);
    drag = null; asked++;
    single = upright.matches;
    open(page);
  });
  const hash = () => (parseInt(location.hash.slice(1)) || 1) - 1;
  addEventListener('hashchange', () => open(hash()));
  root.classList.add('ready');
  open(hash());
  if (document.documentElement.classList.contains('lifted') && at === 0 && !single) setTimeout(() => { if (at === 0 && goal === 0 && !drag) go(1); }, 350); // straight from the card: open the cover
  return shut;
}
