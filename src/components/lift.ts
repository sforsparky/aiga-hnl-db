// Opening a Winners Book from its card. The book rises out of the page, grows and flattens until its cover lies exactly
// where the reader will draw it, then the reader's own page loads underneath. Going back does the same in reverse.
// Anything unexpected just follows the link.
import { still } from './dither';

const TIME = 800, WAIT = 700;
type Rect = { left: number; top: number; width: number; height: number };
/** An ordinary click, by someone who hasn't asked for less motion. */
const plain = (e: MouseEvent) => !(e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || still());

export function lift() {
  const linkOf = (e: Event) => (e.target as Element).closest<HTMLAnchorElement>('.book a[href$="/book/"]');
  const asked = new Map<string, Promise<Document>>();
  /** The reader's page and its cover, fetched as soon as someone looks like opening it. */
  function fetchBook(href: string) {
    if (!asked.has(href)) asked.set(href, fetch(href).then(async (res) => {
      if (!res.ok) throw new Error(String(res.status));
      const doc = new DOMParser().parseFromString(await res.text(), 'text/html'), cover = new Image();
      cover.src = doc.querySelector('.page.r img')!.getAttribute('src')!;
      await cover.decode();
      return doc;
    }));
    const doc = asked.get(href)!;
    doc.catch(() => asked.delete(href));
    return doc;
  }
  for (const ev of ['pointerover', 'touchstart', 'focusin']) addEventListener(ev, (e) => { const a = linkOf(e); if (a && !still()) fetchBook(a.href).catch(() => {}); }, { passive: true });

  // A tap has no hover before it, so a book in view is fetched ahead of one. Measuring it early leaves the reader's stylesheet in the cache.
  const near = new IntersectionObserver((seen) => { for (const { isIntersecting, target } of seen) if (isIntersecting && !still()) { near.unobserve(target); fetchBook((target as HTMLAnchorElement).href).then(landing).catch(() => {}); } });
  for (const a of document.querySelectorAll('.book a.open[href$="/book/"]')) near.observe(a);

  /** Where the reader will put the cover: lay its page out unseen, with its own styles kept to itself, and measure. */
  async function landing(doc: Document) {
    const box = document.createElement('div'), room = box.attachShadow({ mode: 'open' });
    box.style.cssText = 'position:fixed;inset:0;overflow:hidden;visibility:hidden';
    const parts = [...doc.querySelectorAll('link[rel="stylesheet"], style, .mast, main')].map((el) => document.importNode(el, true));
    const styled = parts.filter((el) => el instanceof HTMLLinkElement).map((el) => new Promise((ok, no) => { el.addEventListener('load', ok); el.addEventListener('error', no); }));
    room.append(...parts);
    document.body.append(box);
    try {
      await Promise.all(styled);
      const at = room.querySelector('.page.r')!.getBoundingClientRect();
      if (!at.width) throw new Error('no page to land on');
      return at;
    } finally { box.remove(); }
  }

  let layer: HTMLElement | null = null, from: HTMLElement | null = null;
  function reset() {
    layer?.remove();
    if (from) from.style.visibility = '';
    document.documentElement.classList.remove('lifting', 'settling');
    layer = from = null;
  }
  addEventListener('pageshow', (e) => { if (e.persisted) reset(); }); // Back can bring this page back as it was left

  /** Swap the card's book for a copy that can leave the card. The result flies it to `to`, or from there back down. */
  async function raise(card: HTMLElement) {
    const stand = card.querySelector<HTMLElement>('.open')!, tome = stand.querySelector<HTMLElement>('.tome')!;
    // its pose right now, which may be mid-hover, and its box without the pose
    const pose = getComputedStyle(tome).transform;
    const copy = tome.cloneNode(true) as HTMLElement;
    tome.style.cssText += ';transition:none;transform:none';
    const box = tome.getBoundingClientRect(), eye = stand.getBoundingClientRect();
    tome.style.transform = '';
    tome.getBoundingClientRect(); // back in its pose before transitions return, or it would swing there
    tome.style.transition = '';

    layer = document.createElement('div');
    layer.className = 'lift';
    layer.style.cssText = `--pages:${card.style.getPropertyValue('--pages')};perspective-origin:${eye.left + eye.width / 2}px ${eye.top + eye.height / 2}px`;
    copy.style.cssText += `;position:absolute;left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px;transform:${pose}`;
    layer.append(copy);
    layer.style.visibility = 'hidden';
    document.body.append(layer);
    await Promise.all([...copy.querySelectorAll('img')].map((img) => { img.loading = 'eager'; return img.decode(); })); // or Safari shows a blank cover first
    await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
    layer.style.visibility = '';
    from = tome;
    tome.style.visibility = 'hidden';

    return (to: Rect, down = false) => {
      const how = { duration: TIME, easing: 'cubic-bezier(0.65, 0, 0.2, 1)', fill: 'both' } as const;
      const way = (up: string[]) => (down ? up.reverse() : up);
      const x = to.left + to.width / 2 - box.left - box.width / 2, y = to.top + to.height / 2 - box.top - box.height / 2;
      const cast = copy.querySelector('.cast')!;
      // a book cropped by its picture's bottom edge comes out from behind it, and slips back
      const frame = card.closest('.tile')?.getBoundingClientRect();
      if (frame) layer!.animate({ clipPath: way([`inset(0 0 ${Math.max(0, innerHeight - frame.bottom)}px)`, 'inset(0)']) }, how);
      copy.querySelector('.front')!.animate({ opacity: way(['1', '0']) }, { ...how, pseudoElement: '::after' });
      cast.animate({ opacity: way([getComputedStyle(cast).opacity, '0']) }, { ...how, duration: TIME * (down ? 1 : 0.7) });
      return copy.animate({ transform: way([pose, `translate(${x}px, ${y}px) scale3d(${to.width / box.width}, ${to.height / box.height}, 0.001)`]) }, how).finished;
    };
  }

  addEventListener('click', async (e) => {
    const a = linkOf(e);
    if (!a || !plain(e)) return;
    e.preventDefault();
    if (layer) return;
    try {
      const to = await Promise.race([fetchBook(a.href).then(landing), new Promise<never>((_, no) => setTimeout(no, WAIT))]);
      if (layer) return; // a second click while the first was waiting
      const fly = await raise(a.closest<HTMLElement>('.book')!);
      document.documentElement.classList.add('lifting');
      await fly(to);
      sessionStorage.setItem('lifted', '1');
      sessionStorage.setItem('from', JSON.stringify({ book: a.pathname, path: location.pathname, search: location.search, y: scrollY }));
    } catch { /* slow, offline or changed: open it the ordinary way */ }
    location.href = a.href;
  });

  /** Arriving from the reader. Base.astro has already hidden this page and drawn the cover where the reader left it. */
  async function land() {
    const root = document.documentElement, { landing } = root.dataset;
    if (!landing) return;
    try {
      const { book, y, ...to } = JSON.parse(landing) as Rect & { book: string; y?: number };
      const card = document.querySelector<HTMLElement>(`.book a[href="${book}"]`)!.closest<HTMLElement>('.book')!, stand = card.querySelector('.open')!;
      await Promise.race([document.fonts.ready, new Promise((ok) => setTimeout(ok, WAIT))]); // type settles the page's height
      if (y !== undefined) scrollTo({ top: y, behavior: 'instant' });
      const at = stand.getBoundingClientRect(), middle = at.top + at.height / 2;
      if (y === undefined || middle < 0 || middle > innerHeight) stand.scrollIntoView({ block: 'center', behavior: 'instant' });
      const fly = await raise(card), landed = fly(to, true);
      root.classList.add('settling');
      delete root.dataset.landing;
      await landed;
    } catch { /* the page simply appears */ }
    delete root.dataset.landing;
    reset();
  }
  land();
}

/** On the reader's page: its first link closes the book and takes it back to the card it came from. */
export function lower(shut: () => Promise<void>) {
  const back = document.querySelector<HTMLAnchorElement>('.reader .home')!, root = document.documentElement;
  const from = JSON.parse(sessionStorage.getItem('from') ?? 'null') as { book: string; path: string; search: string; y: number } | null;
  const known = from?.book === location.pathname;
  if (known && from.path === '/winners/') {
    back.href = from.path + from.search;
    back.textContent = 'Back to Winners';
  }
  addEventListener('pageshow', (e) => { if (e.persisted) root.classList.remove('lowering'); });
  back.addEventListener('click', async (e) => {
    if (!plain(e)) return;
    e.preventDefault();
    if (root.classList.contains('lowering')) return;
    root.classList.add('lowering');
    await shut();
    const { left, top, width, height } = document.querySelector('.page.r')!.getBoundingClientRect(), cover = document.querySelector<HTMLImageElement>('.page.r img');
    if (cover) sessionStorage.setItem('landing', JSON.stringify({ left, top, width, height, path: back.pathname, src: cover.src, book: location.pathname, y: known && from.path === back.pathname ? from.y : undefined }));
    location.href = cover ? back.pathname + back.search : back.href; // no #winners, which would scroll the page mid-flight
  });
}
