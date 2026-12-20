<p align="center">
  <img src="./docs/header.svg" width="100%" alt="NDD UI — React components with a pulse." />
</p>

<p align="center">
  <a href="#use-a-component">Install</a> ·
  <a href="./docs/README.md">Docs</a> ·
  <a href="./registry/ui">Source</a> ·
  <a href="./docs/components.md">Examples</a> ·
  <a href="./CONTRIBUTING.md">Contribute</a> ·
  <a href="./LICENSE">MIT</a>
</p>

NDD UI is an open-source collection of React components by [NDD Studio](https://nddstudio.in). Each component lives in one TypeScript file. Copy it into your project and edit it there. The components use React and browser APIs, with no animation package, CSS framework or provider to configure.

## Components

| Component | What it does | Source |
| --- | --- | --- |
| [Silk Field](docs/components.md#silk-field) | Draws a flowing ribbon on canvas. Adjust its density, color and speed. | [silk-field.tsx](registry/ui/silk-field.tsx) |
| [Glow Button](docs/components.md#glow-button) | Follows the pointer with a soft highlight while preserving native button behavior. | [glow-button.tsx](registry/ui/glow-button.tsx) |
| [Section Menu](docs/components.md#section-menu) | Opens a list of links with optional descriptions, arrow keys and Escape. | [section-menu.tsx](registry/ui/section-menu.tsx) |

## Use a component

### Install with NDD UI

From your React TypeScript project, use Node.js 22.12 or newer, npm and Git. The preview runs directly from this GitHub repository.

```sh
npx github:B-Mustafa/ndd-ui list
npx github:B-Mustafa/ndd-ui add silk-field
```

The CLI uses `src/components/ui` when a `src` directory exists and `components/ui` otherwise. Use `--dry-run` to preview writes. [Read the CLI guide](docs/cli.md).

### Other installation options

**Copy the file.** Pick a source link above and place the file in your React TypeScript project. Keep the [MIT notice](LICENSE) with your copy.

**Use the shadcn CLI.** In a [configured project](https://ui.shadcn.com/docs/installation), run one of these commands.

```sh
npx shadcn@latest add https://raw.githubusercontent.com/B-Mustafa/ndd-ui/main/public/r/silk-field.json
```

```sh
npx shadcn@latest add https://raw.githubusercontent.com/B-Mustafa/ndd-ui/main/public/r/glow-button.json
```

```sh
npx shadcn@latest add https://raw.githubusercontent.com/B-Mustafa/ndd-ui/main/public/r/section-menu.json
```

Import the component from your UI directory. This example uses the `@/components/ui` alias.

```tsx
import { SilkField } from "@/components/ui/silk-field"

export default function Hero() {
  return (
    <div style={{ background: "#080808" }}>
      <SilkField color="#ff8618" density={48} speed={0.8} />
    </div>
  )
}
```

The field is decorative and respects reduced motion. For longer animations, give visitors a pause control. [See a working example](docs/components.md#silk-field).

## Run the playground

Use Node.js 22.12 or newer and npm.

```sh
git clone https://github.com/B-Mustafa/ndd-ui.git
cd ndd-ui
npm ci
npm run dev
```

Open the local address Vite prints. Select **Docs** for the built-in reference and policies. The demo uses all three source files directly. Run `npm run check` for component tests, registry consistency, TypeScript and the production demo build.

## Documentation and policies

[Quick start](docs/README.md) · [Brand assets](docs/brand.md) · [License guide](docs/licensing.md) · [Terms](docs/terms.md) · [Privacy](docs/privacy.md) · [Cookies](docs/cookies.md) · [Security](SECURITY.md)

The MIT license applies now. The website terms, privacy notice and cookie policy are review drafts for the free project.

## Project scope

This is the free component library. Future Pro page sections, blocks and templates will be developed separately. Everything in this repository is available under the [MIT license](LICENSE).

[Report a bug](https://github.com/B-Mustafa/ndd-ui/issues/new) · [Suggest a component](https://github.com/B-Mustafa/ndd-ui/issues/new) · [Contributing guide](CONTRIBUTING.md)
