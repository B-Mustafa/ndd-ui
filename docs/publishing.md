# Publishing NDD UI

The [public playground](https://ndd-ui.vercel.app/) and docs are static HTML. Vercel builds the main branch with `npm ci` and `npm run build` and serves `dist` using clean URLs. The CLI has its own release process. The npm publishing guard stays on until a maintainer verifies the package name and account.

## Before a change

- Run `npm ci`, `npm run check` and `npm run preview`. Check a direct component URL, the install example and the site on a narrow screen.
- Add a documentation route in `demo/docs.tsx` with a unique title and description. Update the source Markdown and link it from an existing page. The renderer generates canonicals, social metadata, structured data and sitemap entries.
- For a new component follow [Contributing](../CONTRIBUTING.md). The registry is the list of components. Each needs a working preview, matching Markdown example and a source link.
- Vercel preview builds set `noindex`. Draft policies and the error page are excluded from the sitemap and set to `noindex` even in production. When a policy is approved, update its wording and date before changing the index setting.
- The production origin defaults to the registry homepage. For a fork set `SITE_URL` to the HTTPS origin before building and update the repository links. For a permanent domain change also update `registry.json`, package metadata and absolute documentation links, regenerate the registry and redirect the previous host to the equivalent paths.

## Check a production release

1. Open the homepage and a component URL while signed out. Confirm both return HTTP 200 and that the page source contains a heading, links, a unique title and a self-referencing canonical. Check that a nonexistent URL returns HTTP 404.
2. Inspect [robots.txt](https://ndd-ui.vercel.app/robots.txt), the [sitemap](https://ndd-ui.vercel.app/sitemap.xml), the [registry](https://ndd-ui.vercel.app/r/registry.json) and the [social card](https://ndd-ui.vercel.app/social.png).
3. In [Google Search Console](https://search.google.com/search-console), verify the URL-prefix property for the production origin with the site owner's account. For HTML file verification add Google's exact public verification file to `public/` and redeploy. Never commit account credentials. Submit `sitemap.xml` in Sitemaps and inspect a sample of component URLs.
4. Monitor indexing, query impressions and clicks after launch. A successful deployment or sitemap submission does not confirm indexing.

See [Google's JavaScript search guidance](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) and [sitemap guide](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).
