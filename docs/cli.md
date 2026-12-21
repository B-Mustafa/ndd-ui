# NDD UI CLI

Use the installer inside a React project that supports JSX or TSX. It copies editable component source, including the MIT notice. No configuration file, account or shadcn installation is required.

## First install

Use Node.js 22.12 or newer, npm with `npx` and Git. Open a terminal in the target project. These commands use NDD Studio’s GitHub repository directly.

```sh
npx github:B-Mustafa/ndd-ui list
npx github:B-Mustafa/ndd-ui add silk-field --dry-run
npx github:B-Mustafa/ndd-ui add silk-field
```

Review the package source before accepting any npm installation prompt. To pin the code, append `#` and a reviewed full commit SHA to the GitHub package spec. The unqualified npm package name is not the distribution channel for this preview.

## Choose a language

The default is TSX. For a JavaScript project, request JSX.

```sh
npx github:B-Mustafa/ndd-ui add contour-knot stepper --jsx
```

This writes `contour-knot.jsx` and `stepper.jsx`. Both formats use named imports without a file extension. Installing a second format for the same component in the same directory would make those imports ambiguous, so choose a different directory to compare versions.

## Commands

| Command or flag | Effect |
| --- | --- |
| `list` | List the bundled components and their descriptions. |
| `add <name> [more names]` | Copy one or more components. Repeating a name is harmless. |
| `--jsx` or `--tsx` | Select JavaScript or TypeScript source for the whole batch. Use one flag at a time. |
| `--dry-run` | Show planned component writes without creating them. npm may still cache the installer. |
| `--dir <directory>` | Use a project-relative output folder. |
| `--version` or `-v` | Print the CLI version. |
| `--help` or `-h` | Show the usage summary. |

## Choose a directory

If your project has a `src` directory the default is `src/components/ui`. Otherwise it is `components/ui`. For an existing design system, choose your own path.

```sh
npx github:B-Mustafa/ndd-ui add section-menu glow-button --dir src/ui
```

For example, in `src/App.tsx` you can then write the following.

```tsx
import { GlowButton } from "./ui/glow-button"

export default function App() {
  return <GlowButton>Save changes</GlowButton>
}
```

## How to update or remove a component

The CLI skips unchanged files. A conflict stops the planned install before writing the batch. To update a customized component, install the new version into a temporary project folder with `--dir`, compare the two files and merge the changes you want. Remove the temporary folder when done. To uninstall, remove imports and usage before deleting the copied file.

The CLI makes no changes to package manifests, lockfiles, Tailwind configuration or global CSS. It has no automatic update service. It works with the registry bundled in the version you run. See the [privacy notice](privacy.md).

## Troubleshooting

- **Unknown component** — Run `list` and copy the exact name.
- **Unsupported destination** — Use a real folder inside the project. Absolute paths, parent traversal, symlinks and reserved directories are rejected.
- **GitHub access unavailable** — Copy a [component source file](../registry/ui) directly, or use `node bin/ndd-ui.mjs list` from an existing checkout. A local checkout can run the CLI without installing development dependencies.
- **Existing shadcn project** — The [alternative installation commands](../README.md#use-a-component) continue to work.
