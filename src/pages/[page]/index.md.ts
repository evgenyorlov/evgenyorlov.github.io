import { getCollection, type CollectionEntry } from 'astro:content';
import type { APIRoute, GetStaticPaths } from 'astro';

export const getStaticPaths = (async () =>
  (await getCollection('pages')).map((page) => ({ params: { page: page.id }, props: { page } }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ page: CollectionEntry<'pages'> }> = ({ props: { page } }) =>
  new Response(`# ${page.data.title}\n\n${page.body?.trim() ?? ''}\n`, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
