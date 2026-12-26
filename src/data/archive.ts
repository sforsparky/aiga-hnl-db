// The archive's data, worked out once and shared by every page.
import winners from './winners.json';
import albums from './albums.json';
import facebook from './facebook.json';
import { SHOWS, EVENTS, canon } from './shows';

/** `team` holds [role, names] pairs, as the winners gallery printed them. */
type Winner = { y: number; a: string; t: string; f: string; c?: string; p?: string; n?: string; team?: [string, string][] };
type Tier = 'top' | 'std' | 'student';
const tierOf = (a: string): Tier => (/Student|Uncredited/.test(a) ? 'student' : /^(Top|Best)/.test(a) ? 'top' : 'std');
const ORDER: Tier[] = ['top', 'std', 'student'];
export const rows = (winners as Winner[]).map((w) => ({ ...w, firm: canon(w.f), tier: tierOf(w.a) }));

/** Each show with its awards, top picks first. A row's place in `list` is its anchor on the year page: #w1, #w2... */
export const shows = SHOWS.map((show) => ({
  show,
  list: rows.filter((r) => r.y === show.year).sort((a, b) => ORDER.indexOf(a.tier) - ORDER.indexOf(b.tier)),
}));

export const UNDATED = 'undated';
export const eventsIn = (yr: string) => EVENTS.filter((e) => (e[0].slice(0, 4) || UNDATED) === yr);

/** Every year with a page, oldest first, then the events nobody has dated. */
export const YEARS = [...new Set([...SHOWS.map((s) => String(s.year)), ...EVENTS.map((e) => e[0].slice(0, 4) || UNDATED)])]
  .sort()
  .map((yr) => ({
    yr,
    label: yr === UNDATED ? 'Date Unknown' : yr,
    show: shows.find((s) => String(s.show.year) === yr),
    events: eventsIn(yr),
  }));
const covers = import.meta.glob<{ default: ImageMetadata }>('../assets/albums/*.jpg', { eager: true });
export const cover = (id: string) => covers[`../assets/albums/${id}.jpg`].default;
/** Where each cover's crop is aimed, so frames of any shape keep people's heads in. `at` in albums.json; dead center without one. */
const aims = new Map(Object.entries(albums as Record<string, { at?: string }>).flatMap(([id, { at }]) => (at ? [[cover(id), `object-position:${at}`] as const] : [])));
export const aim = (photo: ImageMetadata) => aims.get(photo);
/** The photo itself has no head in it, so it reads as a bad crop at masthead size. */
const HEADLESS = new Set(['72157636915384596']);
/** Album covers from some events, minus the high school workshops: those stay in the event list and are never featured. */
export const photosIn = (events: typeof EVENTS) =>
  events.flatMap((e) => (e[1].startsWith('Design L.A.B.') ? [] : e[5] ?? [])).filter((id) => !HEADLESS.has(id)).map(cover);
/** The home masthead's wall, hand-picked by the end of each album id. */
export const FEATURED = ['028993203', '399627319', '875058820', '780357731', '263349031', '648375604', '096063405', '867000986', '762565889',
  '137196456', '617527749', '836723977', '686290584', '219582451', '842002564', '023067815', '053553619', '461767628']
  .map((end) => Object.entries(covers).find(([path]) => path.endsWith(`${end}.jpg`))![1].default);
/** Who took an event's Flickr photos, each name once. */
export const photosBy = (ids: string[] = []) => [...new Set(ids.map((id) => (albums as Record<string, { by?: string }>)[id].by).filter(Boolean))].join(' & ');
/** The chapter's Facebook picture for an event with no Flickr album, from facebook.json: keyed by date and name, linked to its own album where it has one. */
export const postOf = ([date, name]: (typeof EVENTS)[number]) => (facebook as Record<string, { photo: string; album?: string }>)[`${date} ${name}`];
export const count = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;
