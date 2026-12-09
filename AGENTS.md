# Working on eorlov.com

## Build and preview

Install the Hugo version pinned in `.github/workflows/deploy.yml`. From the repository root, run:

```sh
git submodule update --init --recursive
hugo --minify
hugo server -D
```

The build writes to `public/`. The preview serves drafts at `http://localhost:1313/`.

## Where to make changes

- Standalone pages live in `content/<page>/index.md`. Put articles in `content/posts/<slug>/index.md` and store article-specific images beside the article.
- Edit site, menu, and theme settings in `config/_default/`. Shared images go in `assets/`. Files in `static/`, including the custom-domain `CNAME` and favicons, are copied to the published site.
- When adding third-party media, record the source and license and include any required credit.
- Blowfish is pinned as a Git submodule at `themes/blowfish`. Update it to a tagged release and record the new submodule commit in this repository. Put site customizations in the parent repository.

## Before submitting

Run `hugo --minify` and preview the affected pages. When removing content or assets, build into a fresh destination to check for stale URLs. GitHub Actions publishes to the `gh-pages` branch on pushes to `main`.
