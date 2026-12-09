import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { getPosts } from '../posts';
import { getTaxonomyTerms, taxonomyKeys } from '../taxonomies';

export const GET: APIRoute = async ({ site }) => {
  const [pages, posts] = await Promise.all([getCollection('pages'), getPosts()]);
  const paths = [
    '/',
    '/posts/',
    ...pages.map(({ id }) => `/${id}/`),
    ...posts.map(({ id }) => `/posts/${id}/`),
    ...taxonomyKeys.flatMap((taxonomy) => {
      const terms = getTaxonomyTerms(posts, taxonomy);
      return terms.length ? [`/${taxonomy}/`, ...terms.map(({ slug }) => `/${taxonomy}/${slug}/`)] : [];
    }),
  ];
  const locations = paths.map((path) => {
    const url = new URL(path, site).href.replaceAll('&', '&amp;');
    return `<url><loc>${url}</loc></url>`;
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${locations.join('\n')}\n</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
