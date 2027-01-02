// Guards the hand-edited data: known totals, complete rows, and nothing private.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';

const text = readFileSync(new URL('../src/data/winners.json', import.meta.url), 'utf8');
const rows = JSON.parse(text);
const EXPECTED = { 2001: 5, 2002: 8, 2003: 56, 2005: 61, 2007: 66, 2009: 46, 2011: 65, 2013: 54, 2015: 51, 2017: 53 }; // update when records are added
const counts = {};
for (const r of rows) {
  assert(r.t && r.a && Number.isInteger(r.y), `Incomplete row: ${JSON.stringify(r)}`);
  for (const pair of r.team ?? []) assert(pair.length === 2 && pair.every((s) => s && s === s.trim()), `Bad credit on ${r.t}: ${pair}`);
  counts[r.y] = (counts[r.y] ?? 0) + 1;
}
assert.deepEqual(counts, EXPECTED);
assert(!/@|docs\.google|mail\.google/.test(text), 'Email address or private link in winners.json');

// Events: real dates, and every album has a cover and a photo count.
const { EVENTS, SHOWS } = await import('../src/data/shows.ts');
const albums = JSON.parse(readFileSync(new URL('../src/data/albums.json', import.meta.url), 'utf8'));
for (const [date, name, , , , ids = []] of EVENTS) {
  assert(name && (date === '' || (/^\d{4}(-\d\d(-\d\d)?)?$/.test(date) && !Number.isNaN(Date.parse(date)))), `Bad event: ${date} ${name}`);
  for (const id of ids) assert(albums[id] && existsSync(new URL(`../src/assets/albums/${id}.jpg`, import.meta.url)), `No cover for album ${id}`);
}
// Facebook pictures: each belongs to one event with no Flickr album, and is saved.
for (const [key, p] of Object.entries(JSON.parse(readFileSync(new URL('../src/data/facebook.json', import.meta.url), 'utf8')))) {
  const of = EVENTS.filter((e) => `${e[0]} ${e[1]}` === key);
  assert(of.length === 1 && !of[0][5], `Facebook picture needs one event with no album: ${key}`);
  assert(/^\d+$/.test(p.photo) && /^\d*$/.test(p.album ?? '') && existsSync(new URL(`../src/assets/facebook/${p.photo}.jpg`, import.meta.url)), `Bad Facebook picture: ${key}`);
}
assert(!/Hawai‘i.s 5-O/.test(text + JSON.stringify([EVENTS, SHOWS])), 'The show’s official name is Hawaii’s 5-O, with no ‘okina');
assert.deepEqual(EVENTS.map((e) => e[0] || '9'), EVENTS.map((e) => e[0] || '9').sort(), 'Events out of date order');
for (const s of SHOWS) assert(!s.book || existsSync(new URL(`../public${s.book.href}`, import.meta.url)), `No Winners Book saved for ${s.year}`);
for (const { year, book } of SHOWS) {
  if (!book) continue;
  const pages = new URL(`../public/books/${year}/`, import.meta.url);
  assert(existsSync(pages) && readdirSync(pages).filter((f) => f.endsWith('.webp')).length === book.pages, `Page pictures for the ${year} Winners Book don’t match its page count: run scripts/book-pages.mjs ${year}`);
  assert((book.pages + (book.gap ? 1 : 0)) % 2 === 0, `The ${year} Winners Book needs an even page count, so its back cover falls on the back`);
}
for (const s of SHOWS) assert(!s.book || existsSync(new URL(`../src/assets/books/${s.year}.jpg`, import.meta.url)), `No cover for the ${s.year} Winners Book`);
for (const s of SHOWS) assert(!s.album || albums[s.album], `Unknown album on the ${s.year} show`);
assert(!/@[a-z]|\d{3}[-.]\d{4}/i.test(JSON.stringify(EVENTS)), 'Email address or phone number in the events');
// Design news: every dated year has one story, with a title, a note and a Wikipedia page.
const world = JSON.parse(readFileSync(new URL('../src/data/world.json', import.meta.url), 'utf8'));
const years = [...new Set([...SHOWS.map((s) => String(s.year)), ...EVENTS.map((e) => e[0].slice(0, 4))])].filter(Boolean).sort();
assert.deepEqual(Object.keys(world), years, 'Years in world.json');
for (const [yr, c] of Object.entries(world)) assert(c.length === 3 && c.every((s) => s && s === s.trim()) && !/\s/.test(c[2]), `Bad design news in ${yr}`);
// Their pictures: one for each story, saved, with the credit its license asks for.
const pictures = JSON.parse(readFileSync(new URL('../src/data/world-images.json', import.meta.url), 'utf8'));
assert.deepEqual(Object.keys(pictures).sort(), Object.values(world).map((c) => c[2]).sort(), 'Pictures in world-images.json');
for (const [page, p] of Object.entries(pictures)) {
  assert(p.by && p.license && p.image && /^https:\/\/commons\.wikimedia\.org\//.test(p.source), `Bad picture credit: ${page}`);
  assert(existsSync(new URL(`../src/assets/world/${p.image}.jpg`, import.meta.url)), `No picture saved for ${page}`);
}

// Every venue picture belongs to a show, is saved, and credits its photographer and license.
for (const [venue, p] of Object.entries(JSON.parse(readFileSync(new URL('../src/data/venues.json', import.meta.url), 'utf8')))) {
  assert(SHOWS.some((s) => s.venue === venue), `No show at ${venue}`);
  assert(p.by && p.license && p.terms && p.source, `No credit for ${venue}`);
  assert(existsSync(new URL(`../src/assets/venues/${p.image}.jpg`, import.meta.url)), `No picture saved for ${venue}`);
}
// Presidents: in order, and the shows agree on who led the chapter.
const { PRESIDENTS, ledIn } = await import('../src/data/presidents.ts');
assert.deepEqual(PRESIDENTS.map((p) => p.from ?? 9999), PRESIDENTS.map((p) => p.from ?? 9999).sort(), 'Presidents out of order');
for (const s of SHOWS) assert(ledIn(s.year).some((p) => p.name === s.president), `${s.president} wasn’t president in ${s.year}`);
// Boards: each belongs to a president, and has nobody's contact details.
const { BOARDS } = await import('../src/data/boards.ts');
for (const b of BOARDS) {
  assert(PRESIDENTS.some((p) => p.name === b.president), `Unknown president on the ${b.label} board`);
  assert(b.source && b.years.length && b.people.every((p) => p.length === 2 && p.every((s) => s && s === s.trim())), `Bad ${b.label} board`);
}
assert(!/@|\d{3}[-. ]\d{4}/.test(JSON.stringify(BOARDS)), 'Email address or phone number in the boards');
// The updates log: real dates, newest first, and no private details.
const { UPDATES } = await import('../src/data/updates.ts');
for (const u of UPDATES) assert(/^\d{4}-\d\d-\d\d$/.test(u.date) && !Number.isNaN(Date.parse(u.date)) && u.what && u.more, `Bad update: ${u.what}`);
assert.deepEqual(UPDATES.map((u) => u.date), UPDATES.map((u) => u.date).sort().reverse(), 'Updates out of date order');
assert(!/@/.test(JSON.stringify(UPDATES)), 'Email address in the updates');
const routes = new Set(['/', '/winners/', '/add/', '/boards/', '/updates/', '/privacy/', '/undated/', ...years.map((y) => `/${y}/`), ...SHOWS.filter((s) => s.book).map((s) => `/${s.year}/book/`)]);
for (const u of UPDATES) if (u.href?.startsWith('/')) assert(routes.has(u.href.split(/[?#]/)[0]), `Unknown internal link in updates: ${u.href}`);
console.log(`${rows.length} awards and ${EVENTS.length} events OK`);
