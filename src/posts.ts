import { getCollection } from 'astro:content';

export async function getPosts(includeDrafts = false) {
  const posts = await getCollection('posts', ({ data }) =>
    includeDrafts || (!data.draft && data.date.getTime() <= Date.now()),
  );
  return posts.sort((left, right) => right.data.date.getTime() - left.data.date.getTime());
}
