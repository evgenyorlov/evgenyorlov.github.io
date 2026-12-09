import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getPosts } from '../posts';
import { siteDescription, siteName } from '../site';

export const GET: APIRoute = async ({ site }) =>
  rss({
    title: siteName,
    description: siteDescription,
    site: site!,
    items: (await getPosts()).map(({ id, data }) => ({
      title: data.title,
      description: data.description,
      pubDate: data.date,
      link: `/posts/${id}/`,
    })),
  });
