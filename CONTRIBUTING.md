# Contributing to NDD UI

Start with a real interface problem. For a new component, open an issue with the interaction you want, who needs it and a small example. Bug reports are most helpful with reproduction steps, the browser, screen size and expected behavior.

## Local setup

Use Node.js 22.12 or newer. Install with `npm ci` and start the demo with `npm run dev`.

## Adding a component

1. Create a single file in `registry/ui` using a lowercase, hyphenated name. Include the full [MIT notice](LICENSE) in the file, following the existing components. Export a named React component with typed props. Keep the source usable after copying it out of the repo.
2. Add a matching item to `registry.json`. Run `npm run registry:build` and commit the regenerated files in `public/r`. Edit the TSX source directly, as regeneration replaces the JSON output.
3. Add an example under a second-level heading matching the catalog title in `docs/components.md`. Include the file name in your TSX import. Update the item list in `demo/catalog.ts`, wire up a preview in `demo/playground.tsx` and add a source link in the README. The build creates a component page and adds it to the sitemap.
4. Exercise keyboard and touch interaction, narrow screens and reduced motion. For animated components, release event listeners, observers and frames on unmount.
5. Add a regression test in `tests` and run `npm run check`. Include the test result and a short recording or screenshot for visual changes in your pull request.

Keep changes focused and original. Only submit material you can share under this project's MIT license. Keep secrets, paid assets and commercial source outside the repository.

Read the [community guidelines](https://github.com/B-Mustafa/ndd-ui/blob/main/CODE_OF_CONDUCT.md) before joining a discussion.

For a security issue, follow the [private reporting process](SECURITY.md). Before a release, review the [maintainer checklist](docs/release-checklist.md).
