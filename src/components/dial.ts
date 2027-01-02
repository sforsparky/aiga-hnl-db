// The timeline moves between years without a page load. Click a year, or drag the line, and the photos, the
// number and everything below slide over together. Every year is still its own real page: this fetches it,
// swaps it in and updates the address, so links, Back and search engines all see one page per year.
import { still } from './dither';

type Page = { photos: HTMLElement; title: HTMLElement; pane: HTMLElement; name: string; url: string };
const read = (doc: Document): Page => ({
  photos: doc.querySelector('.photos')!, title: doc.querySelector('.yearhead .title')!, pane: doc.querySelector('.pane')!,
  name: doc.title, url: doc.querySelector<HTMLLinkElement>('link[rel=canonical]')!.href,
});

const styles = (doc: Document) => [...doc.querySelectorAll('link[rel=stylesheet]')].map((l) => l.getAttribute('href')).join();

export function dial() {
  const nav = document.querySelector<HTMLElement>('.dial')!, strip = nav.querySelector<HTMLElement>('div')!;
  const heard = nav.querySelector<HTMLElement>('[role=status]')!;
  const head = document.querySelector<HTMLElement>('.yearhead')!, main = document.querySelector<HTMLElement>('main')!;
  const links = [...nav.querySelectorAll('a')], last = links.length - 1;
  let home = links.findIndex((a) => a.ariaCurrent === 'page');
  const pages = new Map<number, Page>([[home, read(document)]]), asked = new Map<number, Promise<void>>();
  let p = home, x0 = 0, x1 = 0, t1 = 0, speed = 0, held = false, dragged = false, busy = false, queued = -1, goal = home;

  function load(i: number) {
    if (!links[i] || pages.has(i)) return Promise.resolve();
    if (!asked.has(i)) asked.set(i, fetch(links[i].href).then(async (res) => {
      if (!res.ok) throw new Error(String(res.status));
      const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
      if (styles(doc) !== styles(document)) throw new Error('The site has changed since this page loaded'); // then go() opens it the ordinary way
      pages.set(i, read(doc));
      if (dragged) draw(p);
    }).catch(() => {}).then(() => { asked.delete(i); }));
    return asked.get(i)!;
  }

  /** Fetch a year and its photos before it is on screen. Lazy ones would only start loading once they slid into view. */
  const primed = new Set<number>([home]);
  async function prime(i: number) {
    await load(i);
    const page = pages.get(i);
    if (!page || primed.has(i)) return;
    primed.add(i);
    for (const el of [page.photos, page.pane]) document.adoptNode(el); // images in a parsed page load nothing until they belong to this one
    for (const img of [...page.photos.querySelectorAll('img'), ...page.pane.querySelectorAll<HTMLImageElement>('.pic img, .lead img')]) {
      img.loading = 'eager';
      img.src = img.src; // starts the download
      img.decode().catch(() => {}); // unpacks it now, not mid-slide
    }
  }
  const neighbors = () => { if (!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData) { prime(home - 1); prime(home + 1); } };

  /** Year `a` on its way out and year `b` on its way in, `t` of the way there. `b` waits on its own side. */
  function place(a: number, b: number, t: number) {
    const side = b > a ? 1 : -1;
    for (const [i, { photos, title, pane }] of pages) {
      const off = i === a ? -t * side : i === b ? (1 - t) * side : NaN, seen = Math.abs(off) < 1;
      if (i !== home) pane.inert = true;
      for (const [el, host] of [[photos, head], [title, head], [pane, main]] as const) {
        if (i === home) el.style.visibility = seen ? '' : 'hidden'; // the year you are on keeps the page's height
        else if (!seen) { if (el.parentNode === host) el.remove(); }
        else if (el.parentNode !== host) { if (host === head) nav.before(el); else main.append(el); }
        el.style.transform = seen && off ? `translate3d(${off * 100}%, 0, 0)` : '';
      }
      const note = title.querySelector<HTMLElement>('.scrawl')!; // trails its year in from the same side
      if (seen) {
        note.style.opacity = off ? String(Math.max(0, 1 - 1.5 * Math.abs(off))) : '';
        note.style.translate = off ? `${off * 160}px` : '';
      } else if (note.style.opacity || note.style.translate) {
        note.style.opacity = note.style.translate = '';
      }
    }
  }
  function light(near: number) { links.forEach((a, i) => a.toggleAttribute('data-on', i === near)); }

  function draw(at: number) { // while dragging, whichever two years are on screen
    p = at;
    strip.style.setProperty('--at', String(p));
    const on = Math.max(0, Math.min(last, p)), a = Math.min(Math.floor(on), last - 1);
    for (let i = a - 1; i <= a + 2; i++) prime(i);
    place(a, a + 1, on - a);
    light(Math.round(on));
  }

  function arrive(to: number) {
    const page = pages.get(to)!, old = pages.get(home)!;
    if (to !== home) {
      home = to;
      page.pane.inert = false;
      for (const el of [old.photos, old.title, old.pane]) { el.remove(); el.style.visibility = ''; }
      links.forEach((a, i) => (i === to ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
      document.title = page.name;
      document.querySelector<HTMLLinkElement>('link[rel=canonical]')!.href = page.url;
      heard.textContent = links[to].dataset.label!;
      dispatchEvent(new CustomEvent('year', { detail: links[to].pathname }));
    }
    held = dragged = busy = false;
    p = home;
    strip.style.setProperty('--at', String(home));
    strip.style.transform = '';
    place(home, home === last ? home - 1 : home + 1, 0);
    light(-1);
    main.classList.remove('sliding');
    if (queued >= 0) { const next = queued; queued = -1; go(next, false); } else neighbors();
  }

  /** Slide to a year. A far one comes straight in from its side instead of running through every year between. */
  async function go(to: number, push: boolean) {
    if (!busy && to === home && !dragged) return;
    if (push && links[to].pathname !== location.pathname) history.pushState(null, '', links[to].href); // up front, so quick clicks keep their order
    goal = to;
    if (busy) { queued = to; return; }
    busy = true;
    prime(to);
    await load(to);
    if (!pages.has(to)) { location.href = links[to].href; return; } // could not fetch it: open it the ordinary way
    const far = !dragged, from = Number(strip.style.getPropertyValue('--at')), start = performance.now(), time = far ? 420 : 240;
    main.classList.add('sliding');
    if (far && !still()) {
      light(to);
      const outPage = pages.get(home)!, inPage = pages.get(to)!;
      const side = to > home ? 1 : -1;
      inPage.pane.inert = true;
      for (const [el, host] of [[inPage.photos, head], [inPage.title, head], [inPage.pane, main]] as const) {
        if (el.parentNode !== host) { if (host === head) nav.before(el); else main.append(el); }
        el.style.transform = `translate3d(${side * 100}%, 0, 0)`;
      }
      await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))); // let Safari paint the incoming layer before animating, matching lift.ts
      const ease = { duration: time, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' } as const;
      const anims: Animation[] = [
        strip.animate([
          { transform: `translate3d(calc(${from + 0.5} * -1 * var(--step)), 0, 0)` },
          { transform: `translate3d(calc(${to + 0.5} * -1 * var(--step)), 0, 0)` },
        ], ease),
        ...[outPage.photos, outPage.title, outPage.pane].map((el) => el.animate([
          { transform: 'translate3d(0, 0, 0)' },
          { transform: `translate3d(${-side * 100}%, 0, 0)` },
        ], ease)),
        ...[inPage.photos, inPage.title, inPage.pane].map((el) => el.animate([
          { transform: `translate3d(${side * 100}%, 0, 0)` },
          { transform: 'translate3d(0, 0, 0)' },
        ], ease)),
      ];
      const outNote = outPage.title.querySelector<HTMLElement>('.scrawl');
      const inNote = inPage.title.querySelector<HTMLElement>('.scrawl');
      if (outNote) anims.push(outNote.animate([{ opacity: 1, translate: '0px' }, { opacity: 0, translate: `${-side * 160}px` }], ease));
      if (inNote) anims.push(inNote.animate([{ opacity: 0, translate: `${side * 160}px` }, { opacity: 1, translate: '0px' }], ease));
      await Promise.all(anims.map((a) => a.finished.catch(() => {})));
      for (const a of anims) a.cancel();
      arrive(to);
      return;
    }
    if (far) light(to);
    const step = (now: number) => {
      const t = still() ? 1 : Math.min(1, Math.max(0, now - start) / time);
      const e = far ? (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2) : 1 - (1 - t) ** 3;
      if (far) {
        const at = from + (to - from) * e;
        strip.style.transform = `translate3d(calc(${at + 0.5} * -1 * var(--step)), 0, 0)`;
        place(home, to, e);
      }
      else draw(from + (to - from) * e);
      if (t < 1) requestAnimationFrame(step); else arrive(to);
    };
    requestAnimationFrame(step);
  }

  nav.addEventListener('pointerdown', (e) => {
    if (busy || e.button || !e.isPrimary) return;
    held = true; dragged = false; x0 = x1 = e.clientX; t1 = e.timeStamp; speed = 0;
    prime(home - 1); prime(home + 1);
  });
  nav.addEventListener('pointermove', (e) => {
    if (!held || !e.isPrimary) return; // a second finger must not grab the line
    const dx = e.clientX - x0, gap = e.timeStamp - t1;
    if (gap > 0) { speed = 0.6 * ((e.clientX - x1) / gap) + 0.4 * speed; x1 = e.clientX; t1 = e.timeStamp; }
    if (!dragged) {
      if (Math.abs(dx) < 6) return;
      dragged = true;
      nav.setPointerCapture(e.pointerId);
      main.classList.add('sliding');
    }
    const to = home - dx / links[0].offsetWidth, over = to < 0 ? to : Math.max(0, to - last);
    draw(to - over + 0.4 * Math.tanh(over)); // past either end it pulls harder and harder
  });
  // a third of the way to the next year is enough to go there
  let slid = 0; // when a drag ended: the click that follows it is not a click on a year
  const drop = (keep: boolean, now = 0) => {
    if (!held) return;
    held = false;
    if (!dragged) return;
    slid = performance.now();
    const coast = now - t1 < 80 ? (speed * 110) / links[0].offsetWidth : 0; // a flick carries on past the finger
    const d = p - coast - home, to = keep ? home + Math.sign(d) * Math.floor(Math.abs(d) + 0.67) : home;
    go(Math.max(0, Math.min(last, to)), true);
  };
  nav.addEventListener('pointerup', (e) => { if (e.isPrimary) drop(true, e.timeStamp); });
  nav.addEventListener('pointercancel', (e) => { if (e.isPrimary) drop(false); });
  addEventListener('pointerup', () => { if (!dragged) held = false; });
  nav.addEventListener('pointerover', (e) => { const i = links.indexOf((e.target as Element).closest('a')!); if (i >= 0) load(i); });
  nav.addEventListener('click', (e) => {
    const i = links.indexOf((e.target as Element).closest('a')!);
    if (i < 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // new tab and the like stay ordinary links
    e.preventDefault();
    if (performance.now() - slid > 60) go(i, true);
  });
  // Back and Forward slide too. Jumps to #winners or #events land here as well and stay put.
  addEventListener('popstate', () => { const i = links.findIndex((a) => a.pathname === location.pathname); if (i >= 0) go(i, false); });

  // Left and Right step through the years, unless the key belongs to something else
  addEventListener('keydown', (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by || held || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if ((e.target as Element).closest('input, select, textarea, dialog') || document.querySelector('dialog[open], .mega[open]')) return;
    const to = (busy ? goal : home) + by;
    if (!links[to]) return;
    e.preventDefault();
    const inside = nav.contains(document.activeElement);
    go(to, true);
    if (inside) links[to].focus({ preventScroll: true });
  });

  // once this year has finished loading, get the ones on either side ready
  if (document.readyState === 'complete') neighbors(); else addEventListener('load', neighbors, { once: true });

  // tabbing brings a year into view without moving the page
  nav.addEventListener('focusin', (e) => { if (!busy && (e.target as Element).matches(':focus-visible')) strip.style.setProperty('--at', String(links.indexOf(e.target as HTMLAnchorElement))); });
  nav.addEventListener('focusout', () => { if (!dragged && !busy) strip.style.setProperty('--at', String(home)); });
}
