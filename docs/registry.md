# Registry and integrations

The CLI and the shadcn installer use the same source. The catalog lives in [registry.json](../registry.json) and each component has one TSX file in [registry/ui](../registry/ui).

The JSX registry is generated from the same TSX files. The build strips type annotations, preserves JSX and verifies the MIT notice.

## Install with shadcn

In a TypeScript project already [configured for shadcn](https://ui.shadcn.com/docs/installation), run the following.

```sh
npx shadcn@latest add https://ndd-ui.vercel.app/r/silk-field.json
```

For a JavaScript project configured with `"tsx": false`, use the JSX item URL.

```sh
npx shadcn@latest add https://ndd-ui.vercel.app/r/jsx/silk-field.json
```

Replace `silk-field` with another catalog name such as `orbit`, `flip-card` or `section-menu` to install another item. The shadcn CLI uses its own project configuration. The [NDD UI CLI](cli.md) uses its output directory rules instead. Pick one installation path for each component.

## Integrate a catalog

- [JSX catalog](https://ndd-ui.vercel.app/r/jsx/registry.json) lists the JavaScript files. Read an item such as [Stepper](https://ndd-ui.vercel.app/r/jsx/stepper.json) for the full JSX.
- [TSX catalog](https://ndd-ui.vercel.app/r/registry.json) contains component names, titles, descriptions and file paths.
- [Example item JSON](https://ndd-ui.vercel.app/r/section-menu.json) includes the corresponding source in `files[0].content`.

The URLs above track the production deployment. For reproducible builds use the [source repository](https://github.com/B-Mustafa/ndd-ui) at a reviewed commit SHA and read the files in `public/r`. Inspect downloaded source before integrating changes. Files are local copies and do not update automatically.

## Develop locally

1. Edit the original TSX file. Avoid editing generated JSON directly.
2. For a new component, add a matching catalog entry with type `registry:ui` and a lowercase hyphenated name.
3. Run `npm run registry:build` to regenerate `public/r`.
4. Run `npm run check`. The checks compare the generated JSON to the current source and test that the installer preserves the MIT notice.
5. Use `npm run dev` to serve the demo. Inspect `/r/registry.json` and the item URLs on the address Vite prints.

The public registry packages only catalog entries. Keep private material out of the repository and out of the public directory.
