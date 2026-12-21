# NDD UI documentation

NDD UI provides standalone React components in JSX and TSX. Choose a component, copy its source or use the CLI, then change it in your own project.

Try the [live playground](https://ndd-ui.vercel.app/) or [browse the catalog](https://ndd-ui.vercel.app/components).

## Quick start

From a React project with Node.js 22.12 or newer, npm and Git, run the following.

```sh
npx github:B-Mustafa/ndd-ui add glow-button
```

For JavaScript, add `--jsx` to the command. In the playground, the **Code** and **Install** tabs remember your language choice in this browser.

If your entry file is `src/App.tsx` or `src/App.jsx` and your project already has a `src` folder, import the new file like this.

```tsx
import { GlowButton } from "./components/ui/glow-button"

export default function App() {
  return <GlowButton>Get started</GlowButton>
}
```

## Build with the library

- [CLI and installation](cli.md) covers custom folders, dry runs, updating and removal.
- [Components](components.md) covers the props, examples and keyboard interactions for every component.
- [Theme Studio](https://ndd-ui.vercel.app/themes) lets you try a design on the live library and export CSS.
- [Customization](customize.md) explains how to tune and share effects.
- [Keyboard shortcuts](shortcuts.md) covers menus and keyboard search.
- [Registry](registry.md) explains shadcn installation, catalog data and local builds.
- [Brand assets](brand.md) includes the mark, full wordmarks and favicon.
- [Contributing](../CONTRIBUTING.md) explains how to run tests and propose changes.
- [Security](../SECURITY.md) explains how to send a report privately.

## License and policies

- [MIT license](../LICENSE) and [licensing examples](licensing.md)
- [Terms of use](terms.md)
- [Privacy notice](privacy.md)
- [Cookies and local storage](cookies.md)

For a general question, [open an issue](https://github.com/B-Mustafa/ndd-ui/issues/new/choose). Send sensitive questions to [NDD Studio](mailto:hello@nddstudio.in) instead.
