import type { CollectionEntry } from 'astro:content';

export const taxonomies = {
  tags: 'Tags',
  categories: 'Categories',
  authors: 'Authors',
  series: 'Series',
} as const;

export const taxonomyKeys = Object.keys(taxonomies) as (keyof typeof taxonomies)[];

export function getPostTerms(post: CollectionEntry<'posts'>, taxonomy: keyof typeof taxonomies) {
  return post.data[taxonomy].flatMap((label) => {
    const slug = label.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
    return slug ? [{ label, slug }] : [];
  });
}

export function getTaxonomyTerms(posts: CollectionEntry<'posts'>[], taxonomy: keyof typeof taxonomies) {
  const terms = new Map<string, { label: string; slug: string; posts: CollectionEntry<'posts'>[] }>();
  for (const post of posts) {
    for (const { label, slug } of getPostTerms(post, taxonomy)) {
      const term = terms.get(slug) ?? { label, slug, posts: [] };
      if (!term.posts.includes(post)) term.posts.push(post);
      terms.set(slug, term);
    }
  }
  return [...terms.values()].sort((left, right) => left.label.localeCompare(right.label, 'en'));
}
