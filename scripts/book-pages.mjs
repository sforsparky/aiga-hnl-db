// Makes the page pictures the book reader turns, from the web copies in public/books/. Needs pdftoppm (brew install poppler).
// Run it after adding or replacing a book: node scripts/book-pages.mjs 2009
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { SHOWS } from '../src/data/shows.ts';

const year = Number(process.argv[2]);
const book = SHOWS.find((s) => s.year === year)?.book;
if (!book) throw new Error(`No book for ${process.argv[2]}. Usage: node scripts/book-pages.mjs 2009`);
const tmp = mkdtempSync(join(tmpdir(), 'book-')), out = `public/books/${year}`;
execFileSync('pdftoppm', ['-cropbox', '-scale-to-x', '-1', '-scale-to-y', '1600', '-png', `public${book.href}`, join(tmp, 'p')]);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const [i, file] of readdirSync(tmp).sort().entries()) await sharp(join(tmp, file)).webp({ quality: 78 }).toFile(`${out}/${i + 1}.webp`);
rmSync(tmp, { recursive: true });
