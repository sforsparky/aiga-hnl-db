// Every page, for search engines. robots.txt points here.
import type { APIRoute } from 'astro';
import { YEARS } from '@/data/archive';
export const GET: APIRoute = ({ site }) =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', '/winners/', '/add/', '/boards/', '/updates/', '/privacy/', ...YEARS.flatMap((y) => [`/${y.yr}/`, ...(y.show?.show.book ? [`/${y.yr}/book/`] : [])])].map((p) => `<url><loc>${new URL(p, site)}</loc></url>`).join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
