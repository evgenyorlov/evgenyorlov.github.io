import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { getPosts } from '../posts';

export interface SearchEntry {
  title: string;
  url: string;
  description?: string;
  text: string;
}

export const GET: APIRoute = async () => {
  const [pages, posts] = await Promise.all([getCollection('pages'), getPosts()]);
  const entries: SearchEntry[] = [
    ...pages.map(({ id, data, body }) => ({
      title: data.title,
      url: `/${id}/`,
      text: body ?? '',
    })),
    ...posts.map(({ id, data, body }) => ({
      title: data.title,
      url: `/posts/${id}/`,
      description: data.description,
      text: [body, ...data.tags, ...data.categories, ...data.authors, ...data.series].join(' '),
    })),
  ];
  return Response.json(entries);
};
