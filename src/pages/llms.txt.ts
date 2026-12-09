import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { getPosts } from '../posts';
import { siteDescription, siteName } from '../site';

export const GET: APIRoute = async ({ site }) => {
  const [pages, posts] = await Promise.all([getCollection('pages'), getPosts()]);
  const link = (title: string, path: string) => {
    const label = title.replace(/[\\\[\]]/g, '\\$&').replace(/\s+/g, ' ').trim();
    return `- [${label}](${new URL(path, site).href})`;
  };

  const lines = [
    `# ${siteName}`,
    '',
    `> ${siteDescription}`,
    '',
    '## Pages',
    '',
    ...pages.map(({ id, data }) => link(data.title, `/${id}/index.md`)),
    '',
    '## Writing',
    '',
    link('All posts', '/posts/'),
    ...posts.map(({ id, data }) => link(data.title, `/posts/${id}/`)),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
