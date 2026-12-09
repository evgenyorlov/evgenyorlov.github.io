# Working on eorlov.com

## Build and preview

Use Node.js 24 and npm. From the repository root, run:

```sh
npm ci
npm run check
npm run build
npm run test:smoke
npm run dev
```

The production build writes to `dist/`. The smoke test uses Python 3 and checks the generated pages, RSS feeds, and internal links. The development server previews drafts at `http://localhost:4321/`. Use `npm run preview` to serve a production build locally.

## Where to make changes

- Standalone pages live in `content/<page>/index.md`. Put articles in `content/posts/<slug>/index.md` or `index.mdx` and keep article-specific images beside the article.
- Give each post a `title` and `date` (YYYY-MM-DD). Optionally set `description` and `draft: true`. The production build and feeds exclude drafts and future posts.
- Use arrays of labels in `tags`, `categories`, `authors`, or `series` to add an article to the corresponding archives.
- Use backticks for inline code, `$...$` for inline math, and lines containing `$$` to open and close display math. An MDX post can import interactive components from `src/components/`. Apply `class="wide"` to a top-level component or figure to use the full article width.
- Shared page layouts live in `src/layouts/`. Shared styles live in `src/styles/`. Files in `static/`, including the custom-domain `CNAME` and favicons, are copied to the published site.
- When adding third-party media, record the source and license and include any required credit.

## Before submitting

Run `npm run check`, `npm run build`, and `npm run test:smoke`, then preview the affected pages. GitHub Actions runs these checks on pull requests and publishes the static build to `gh-pages` on pushes to `main`.
