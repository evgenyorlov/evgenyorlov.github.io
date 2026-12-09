# eorlov.com

Evgeny Orlov’s personal site and machine learning blog, built with Astro and hosted on GitHub Pages. [Visit the site](https://www.eorlov.com/).

Use Node.js 24 and npm to run the site locally.

```sh
npm ci
npm run dev
```

Open [localhost:4321](http://localhost:4321/). Standalone pages and posts live in `content/`. See [AGENTS.md](AGENTS.md) for authoring details.

Before opening a pull request, run `npm run check`, `npm run build`, and `npm run test:smoke`. The smoke test requires Python 3. Pushes to `main` publish the static build to GitHub Pages.

The site code is available under the [MIT License](LICENSE). Original content in posts is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) unless otherwise noted. Standalone pages, personal media, and third-party material retain their respective rights and licenses.
