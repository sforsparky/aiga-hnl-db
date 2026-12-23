// Pictures for the design news. In src/data/world-images.json give a story's Wikipedia page a Wikimedia Commons
// file name ({ "file": "Name.jpg" }), then run `node scripts/world-images.mjs`.
// Optional: `at` aims the crop, `whole` keeps the full picture on white, `shows` says what is in it.
// It fills in the credit, then saves a 3 by 2 picture mapped from black through yellow to white.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const DATA = new URL('../src/data/world-images.json', import.meta.url);
const DIR = new URL('../src/assets/world/', import.meta.url);
const FREE = /^(CC0|CC BY(-SA)? \d|Public domain|No restrictions|GFDL|MIT|OFL|Attribution)/i;
const STOPS = [[0, [11, 10, 10]], [0.6, [255, 229, 0]], [1, [255, 255, 255]]];
const RAMP = Array.from({ length: 256 }, (_, v) => {
  const t = v / 255, i = t < STOPS[1][0] ? 0 : 1, [a, from] = STOPS[i], [b, to] = STOPS[i + 1];
  return from.map((c, n) => Math.round(c + (to[n] - c) * ((t - a) / (b - a))));
});

const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
async function get(url) {
  for (let n = 1; n < 7; n++) {
    const res = await fetch(url, { headers: { 'User-Agent': 'research-script/1.0' } });
    if (res.ok) return res;
    if (res.status !== 429 && res.status < 500) throw new Error(`${res.status} ${url}`);
    await wait(12 * n);
  }
  throw new Error(`Gave up on ${url}`);
}
const plain = (html = '') => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#0?39;|&#x27;/g, '’').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

const pics = JSON.parse(readFileSync(DATA, 'utf8'));
const slug = (page) => decodeURIComponent(page).normalize('NFD').replace(/[\u0300-\u036f’']/g, '').replace(/[^\w]+/g, '-').toLowerCase();
const todo = Object.entries(pics).filter(([page, p]) => !p.license || !existsSync(new URL(`${slug(page)}.jpg`, DIR)));
mkdirSync(DIR, { recursive: true });
for (let i = 0; i < todo.length; i += 25) {
  const part = todo.slice(i, i + 25);
  const ask = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '960', iiextmetadatafilter: 'LicenseShortName|LicenseUrl|Artist', titles: part.map(([, p]) => `File:${p.file}`).join('|') });
  const { query } = await (await get(`https://commons.wikimedia.org/w/api.php?${ask}`)).json();
  const real = Object.fromEntries((query.normalized ?? []).map((n) => [n.from, n.to]));
  for (const [page, p] of part) {
    const title = `File:${p.file}`, info = query.pages.find((q) => q.title === (real[title] ?? title))?.imageinfo?.[0];
    if (!info) { console.error(`Not on Commons: ${page}: ${p.file}`); continue; }
    const m = info.extmetadata, license = plain(m.LicenseShortName?.value);
    if (!FREE.test(license)) { console.error(`Not clearly free (${license || 'no license'}): ${page}: ${p.file}`); continue; }
    Object.assign(p, { by: p.by ?? (plain(m.Artist?.value) || 'Unknown'), license, image: slug(page), terms: m.LicenseUrl?.value, source: info.descriptionurl });
    const raw = Buffer.from(await (await get(info.thumburl ?? info.url)).arrayBuffer());
    const { data, info: size } = await sharp(raw).rotate().flatten({ background: '#fff' }).resize(960, 640, p.whole ? { fit: 'contain', background: '#fff' } : { fit: 'cover', position: p.at ?? 'attention' }).greyscale().normalise({ lower: 1, upper: 99 }).toColourspace('b-w').raw().toBuffer({ resolveWithObject: true });
    const out = Buffer.alloc(size.width * size.height * 3);
    for (let n = 0; n < size.width * size.height; n++) out.set(RAMP[data[n * size.channels]], n * 3);
    await sharp(out, { raw: { width: size.width, height: size.height, channels: 3 } }).jpeg({ quality: 82, progressive: true }).toFile(new URL(`${slug(page)}.jpg`, DIR).pathname);
    writeFileSync(DATA, JSON.stringify(pics, null, 1) + '\n');
    console.log(`${page}: ${p.by}, ${license}`);
    await wait(1.5);
  }
}
