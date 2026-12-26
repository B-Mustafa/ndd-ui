import Markdown, { defaultUrlTransform } from "react-markdown"
import remarkGfm from "remark-gfm"
import catalog from "../registry.json"
import customize from "../docs/customize.md?raw"
import shortcuts from "../docs/shortcuts.md?raw"
import overview from "../docs/README.md?raw"
import cli from "../docs/cli.md?raw"
import components from "../docs/components.md?raw"
import registry from "../docs/registry.md?raw"
import brand from "../docs/brand.md?raw"
import licensing from "../docs/licensing.md?raw"
import terms from "../docs/terms.md?raw"
import privacy from "../docs/privacy.md?raw"
import cookies from "../docs/cookies.md?raw"
import mit from "../LICENSE?raw"
import security from "../SECURITY.md?raw"
import contributing from "../CONTRIBUTING.md?raw"
import { highlight } from "./syntax"
import { methods } from "./installer"
import { Sidebar } from "./sidebar"
import { repo, componentSections } from "./catalog"
import { PropReference } from "./props"

const license = "# MIT license\n\n" + mit.trim().replace(/^MIT License\s+/, "")

// Guide content, metadata and sitemap entries.
export const guides = [
  [
    "/docs",
    "Quick start",
    "README.md",
    overview,
    "Add your first NDD UI component to React or Next.js with JSX or TSX. Install with npx or copy the source and customize it locally.",
  ],
  [
    "/docs/cli",
    "CLI",
    "cli.md",
    cli,
    "List and install React components with the NDD UI CLI. Preview changes, choose a target directory and update local copies safely.",
  ],
  [
    "/components",
    "Components",
    "components.md",
    components,
    "Browse open-source React components with live demos, JSX and TSX examples, install commands and accessibility notes for each interaction.",
  ],
  [
    "/docs/customize",
    "Customization",
    "customize.md",
    customize,
    "Adjust React background colors, density and motion. Share a configured preview or copy usage code with the selected values.",
  ],
  [
    "/docs/shortcuts",
    "Keyboard shortcuts",
    "shortcuts.md",
    shortcuts,
    "Search NDD UI, navigate menus, bookmark examples and close expanded React previews with a keyboard.",
  ],
  [
    "/docs/registry",
    "Registry",
    "registry.md",
    registry,
    "Use the NDD UI registry with the shadcn CLI, read component JSON files and build the public catalog from TypeScript source.",
  ],
  [
    "/docs/brand",
    "Brand assets",
    "brand.md",
    brand,
    "Download the NDD UI wordmark for light and dark surfaces, the compact mark and browser icon. Find color, spacing and sizing guidance.",
  ],
  [
    "/docs/contributing",
    "Contributing",
    "../CONTRIBUTING.md",
    contributing,
    "Contribute to NDD UI on GitHub. Set up the playground, propose a React component, regenerate the registry and run the project checks.",
  ],
  [
    "/docs/security",
    "Security",
    "../SECURITY.md",
    security,
    "Report a security issue privately to NDD Studio and learn which NDD UI components, registry files and command-line tools are in scope.",
  ],
  [
    "/docs/license",
    "MIT license",
    "../LICENSE",
    license,
    "Read the MIT license and copyright notice for NDD UI components, documentation and the source installer.",
  ],
  [
    "/docs/licensing",
    "License guide",
    "licensing.md",
    licensing,
    "See how to retain the MIT notice when you copy React components, ship a client project, redistribute code or fork the NDD UI library.",
  ],
  [
    "/docs/terms",
    "Terms",
    "terms.md",
    terms,
    "Review the draft terms for the free NDD UI website, documentation and playground.",
    false,
  ],
  [
    "/docs/privacy",
    "Privacy",
    "privacy.md",
    privacy,
    "Review the draft privacy notice for the NDD UI website, local installer, GitHub contributions and contact requests.",
    false,
  ],
  [
    "/docs/cookies",
    "Cookies",
    "cookies.md",
    cookies,
    "Review the draft storage notice for the NDD UI playground, documentation and command-line installer.",
    false,
  ],
] as const

function resolveLink(url: string) {
  const target = guides.find((guide) => guide[2] === url)
  if (target) return target[0]
  if (url.startsWith("../public/")) return url.slice("../public".length)
  if (url === "SECURITY.md") return "/docs/security"
  if (url === "LICENSE") return "/docs/license"
  if (url.startsWith("docs/")) return repo + "/blob/main/" + url
  if (url.startsWith("../")) {
    const path = url.slice(3)
    const view = path === "registry/ui" ? "tree" : "blob"
    return repo + "/" + view + "/main/" + path
  }
  return defaultUrlTransform(url)
}

function Prose({ text }: { text: string }) {
  return (
    <Markdown
      remarkPlugins={[remarkGfm]}
      urlTransform={resolveLink}
      components={{
        code: ({ node: _node, children, className, ...props }) => (
          <code {...props} className={className}>
            {className?.startsWith("language-") && typeof children === "string"
              ? highlight(children, className.slice(9))
              : children}
          </code>
        ),
        table: ({ node: _node, ...props }) => (
          <div className="table-scroll">
            <table {...props} />
          </div>
        ),
      }}
    >
      {text}
    </Markdown>
  )
}

function Catalog({ entries = catalog.items }: { entries?: typeof catalog.items }) {
  return (
    <div className="catalog">
      {entries.map((item) => (
        <a key={item.name} href={"/components/" + item.name}>
          <strong>
            {item.title} <span aria-hidden="true">↗</span>
          </strong>{" "}
          {item.description}
        </a>
      ))}
    </div>
  )
}

export function ComponentGuide({ name }: { name: string }) {
  const item = catalog.items.find((entry) => entry.name === name)!
  const siblings =
    Object.values(componentSections).find((list) => list.some((entry) => entry.id === name)) ?? []
  const related = catalog.items
    .filter((entry) => entry.name !== name && siblings.some((s) => s.id === entry.name))
    .slice(0, 3)
  const [cli, shadcn, manual] = methods(name)
  const [jsCli, jsShadcn, jsManual] = methods(name, "jsx")
  const usage = components.split("\n## " + item.title + "\n")[1]?.split("\n## ")[0]
  if (!usage?.trim()) throw new Error("Add an example for " + name + " to docs/components.md")
  return (
    <div className="reader example-guide">
      <article>
        <nav className="guide-links" aria-label="On this page">
          <a href="#install">Install</a>
          <a href="#usage">Usage</a>
          <a href="#props">Props</a>
          <a href={repo + "/blob/main/" + item.files[0].path}>View on GitHub ↗</a>
        </nav>
        <h2 id="install">Install {item.title}</h2>
        <p>
          {cli.note} <a href="/docs/cli">Read the CLI guide</a>.
        </p>
        <pre>
          <code data-lang="tsx">{highlight(cli.command, "sh")}</code>
          <code data-lang="jsx">{highlight(jsCli.command, "sh")}</code>
        </pre>
        <details className="alternative">
          <summary>Install with shadcn</summary>
          <p>{shadcn.note}</p>
          <pre>
            <code data-lang="tsx">{highlight(shadcn.command, "sh")}</code>
            <code data-lang="jsx">{highlight(jsShadcn.command, "sh")}</code>
          </pre>
        </details>
        <details className="alternative">
          <summary>Copy manually</summary>
          <p>
            Choose Code → Source above. <span data-lang="tsx">{manual.note}</span>
            <span data-lang="jsx">{jsManual.note}</span>
          </p>
        </details>
        <p>
          <a data-lang="tsx" href={"/r/" + name + ".json"}>
            TSX registry
          </a>
          <a data-lang="jsx" href={"/r/jsx/" + name + ".json"}>
            JSX registry
          </a>
          {" · "}
          <a href="/docs/license">MIT license</a>
        </p>
        <h2 id="usage">Usage</h2>
        <p>Adjust the import path to your project.</p>
        <Prose text={usage} />
        <PropReference path={item.files[0].path} />
        <h2>Related components</h2>
        <Catalog entries={related} />
      </article>
    </div>
  )
}

export default function Docs({ path }: { path: string }) {
  const guide = guides.find((entry) => entry[0] === path)!
  return (
    <main className="library-layout guide wrap" id="content">
      <Sidebar path={path} />
      <div className="reader docs">
        <article>
          {path === "/components" ? (
            <>
              <h1>React components</h1>
              <p>
                Try each interaction, then install its JSX or TSX source. Every component works
                without a CSS framework or an animation library.
              </p>
              <Catalog />
              <h2>Installation options</h2>
              <p>
                Use the <a href="/docs/cli">NDD UI CLI</a>, copy a source file from GitHub or use
                the <a href="/docs/registry">shadcn registry</a>. Keep the MIT notice with the file.
              </p>
            </>
          ) : (
            <Prose text={guide[3]} />
          )}
        </article>
      </div>
    </main>
  )
}
