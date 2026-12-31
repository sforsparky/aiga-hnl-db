# AIGA Honolulu Time Capsule

An unofficial archive of AIGA Honolulu: the winners of Hawaii’s 5-O design show, and the chapter’s events and photos. It lives at [aigahnl.inmydna.com](https://aigahnl.inmydna.com). It isn’t run by AIGA.

## Contributing

You don’t need to code. To send a photo, a winners list or a story, use the [Add Something](https://aigahnl.inmydna.com/add/) form.

To fix a credit or add a record here, [open an issue](https://github.com/sforsparky/aiga-hnl-db/issues) or send a pull request:

1. Edit `src/data/winners.json` for awards, or `src/data/shows.ts` for shows and events.
2. Copy names the way the source prints them, and say in the pull request what the source is.
3. If you added or removed an award, update the totals in `scripts/check-data.mjs`.
4. Run `npm run check`.
5. Add a line at the top of `src/data/updates.ts`. Put your name in `by` if you want the credit.

Everything here is public, so leave out email addresses, phone numbers and home addresses. Use the form for anything private.

The 2001 and 2002 winners below the top picks are the biggest gap. The home page lists what else is missing.

## Reusing This

The event photos are from the chapter’s [Flickr](https://www.flickr.com/photos/aigahonolulu/albums/) and are marked All Rights Reserved. The portraits of board members belong to the people pictured and whoever took them, so please don’t reuse them. The Winners Books and the work shown in them belong to the people who made them. The design news pictures come from Wikimedia Commons, each under the license listed in `src/data/world-images.json`. The code has no open-source license yet.

## Where Things Live

| Path | What it holds |
|---|---|
| `src/data/winners.json` | The awards shown on the site. `team` holds role and name pairs, as the gallery printed them |
| `public/books/` | Winners Books, shrunk for the web. Studio addresses and phone numbers are taken out first. Each needs its cover in `src/assets/books/` and page pictures from `node scripts/book-pages.mjs 2009` |
| `src/data/world.json` | One piece of design news for each year: title, note and Wikipedia page |
| `src/data/world-images.json` | The Wikimedia Commons picture and credit for each piece of design news. Add a file name, then run `node scripts/world-images.mjs` |
| `src/styles/tokens.css` | The design tokens: colors, type, sizes, spacing at the page edge and motion |
| `src/styles/site.css` | Every other style, built on the tokens |
| `src/data/presidents.ts` | Chapter presidents and their terms |
| `src/data/boards.ts` | Board lists by year, each with where and when it was printed. Names and roles only |
| `src/data/portraits.ts`, `src/assets/portraits/` | Board members’ portraits, one file per person, named after them. `PORTRAITS` takes them all off the site at once |
| `src/data/shows.ts` | Venue, judges, president and status for each show, plus the events and their Flickr albums |
| `src/data/albums.json`, `src/assets/albums/` | Photo count, photographer and cover for each album. `at` aims the crop, across then down, to keep heads in frame |
| `src/components/` | The pieces pages are made of, such as `Header`, `PageTitle`, `Band` (a section), `Roster` (a board) and `Flyer`, plus the time capsule, the halftone screen, the Browse by Year menu and the draggable timeline |
| `src/data/archive.ts` | Joins the data for the pages |
| `src/layouts/Base.astro` | The frame every page shares |
| `src/pages/index.astro` | Home: the photo masthead, a photo for every year and the capsule |
| `src/components/ShareForm.astro` | The Add Something form: opens as a modal from any link to `/add/`, which is also a page of its own |
| `src/pages/[year].astro` | One page per year, built from the data |
| `src/pages/winners.astro` | Search across every show |
| `src/pages/og/[card].astro`, `public/og.png` | The share image and the page it is printed from |

## Running It

You need Node 22.12 or newer.

```bash
npm install
npm run dev
```

## The Share Image

`public/og.png` is a 1200 by 630 screenshot of `/og/card`, which exists only while `npm run dev` is running. To print it again and shrink it:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --force-prefers-reduced-motion --window-size=1200,630 --virtual-time-budget=8000 --screenshot=public/og.png http://localhost:4321/og/card
node -e "const s=require('sharp'),f='public/og.png';s(f).png({palette:true}).toBuffer().then(b=>require('fs').writeFileSync(f,b))"
```

## The Form

"Add Something" uses Netlify Forms, so it only works on a Netlify deploy with form detection turned on. Requests are capped at 8 MB, with one file each. Entries wait in Netlify until someone adds them by hand.
