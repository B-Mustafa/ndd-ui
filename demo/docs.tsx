import Markdown, { defaultUrlTransform } from "react-markdown"
import remarkGfm from "remark-gfm"
import registry from "../docs/registry.md?raw"
import overview from "../docs/README.md?raw"
import cli from "../docs/cli.md?raw"
import components from "../docs/components.md?raw"
import brand from "../docs/brand.md?raw"
import licensing from "../docs/licensing.md?raw"
import terms from "../docs/terms.md?raw"
import privacy from "../docs/privacy.md?raw"
import cookies from "../docs/cookies.md?raw"
import mit from "../LICENSE?raw"
import security from "../SECURITY.md?raw"
import contributing from "../CONTRIBUTING.md?raw"

const pages = [
  ["start", "Quick start", "README.md", overview],
  ["cli", "CLI", "cli.md", cli],
  ["components", "Components", "components.md", components],
  ["registry", "Registry", "registry.md", registry],
  ["brand", "Brand assets", "brand.md", brand],
  ["contributing", "Contributing", "../CONTRIBUTING.md", contributing],
  ["security", "Security", "../SECURITY.md", security],
  [
    "license",
    "MIT license",
    "../LICENSE",
    "# MIT license\n\n" + mit.trim().replace(/^MIT License\s+/, ""),
  ],
  ["licensing", "License guide", "licensing.md", licensing],
  ["terms", "Terms", "terms.md", terms],
  ["privacy", "Privacy", "privacy.md", privacy],
  ["cookies", "Cookies", "cookies.md", cookies],
]

function resolveLink(url: string) {
  const target = pages.find((page) => page[2] === url)
  if (target) return "#/docs/" + target[0]
  if (url.startsWith("../public/")) return url.slice("../public".length)
  if (url === "SECURITY.md") return "#/docs/security"
  if (url === "LICENSE") return "#/docs/license"
  if (url.startsWith("docs/")) return "https://github.com/B-Mustafa/ndd-ui/blob/main/" + url
  if (url.startsWith("../")) {
    const path = url.slice(3)
    const view = path === "registry/ui" ? "tree" : "blob"
    return "https://github.com/B-Mustafa/ndd-ui/" + view + "/main/" + path
  }
  return defaultUrlTransform(url)
}

export default function Docs({ page }: { page: string }) {
  const [active, label, , source] = pages.find(([key]) => key === page) ?? pages[0]
  return (
    <main className="reader">
      <title>{label + " · NDD UI"}</title>
      <nav aria-label="Documentation">
        {pages.map(([key, name]) => (
          <a key={key} href={"#/docs/" + key} aria-current={key === active ? "page" : undefined}>
            {name}
          </a>
        ))}
      </nav>
      <article>
        <Markdown
          remarkPlugins={[remarkGfm]}
          urlTransform={resolveLink}
          components={{
            table: (properties) => (
              <div className="table-scroll">
                <table {...properties} />
              </div>
            ),
          }}
        >
          {source}
        </Markdown>
      </article>
    </main>
  )
}
