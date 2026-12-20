import { renderToStaticMarkup, renderToString } from "react-dom/server"
import catalog from "../registry.json"
import Docs, { ComponentGuide, guides } from "./docs"
import { Navigation, Playground, repo } from "./playground"

export interface Page {
  path: string
  title: string
  description: string
  component?: string
  noindex?: boolean
}

export const pages: Page[] = [
  {
    path: "/",
    title: "NDD UI — Open-source React components for TypeScript",
    description:
      "Try animated backgrounds, interactive buttons and keyboard-friendly navigation. Copy the React TypeScript source or install with npx. Free under MIT.",
  },
  ...guides.map(([path, name, , , description, index]) => ({
    path,
    title: (path === "/components" ? "React component library" : name) + " · NDD UI",
    description,
    noindex: index === false,
  })),
  ...catalog.items.map((item) => ({
    path: "/components/" + item.name,
    component: item.name,
    title:
      item.title +
      " · React " +
      ({
        "silk-field": "animated background",
        "glow-button": "button with a pointer highlight",
        "section-menu": "navigation menu",
      }[item.name] ?? "component") +
      " · NDD UI",
    description:
      item.description + " Try " + item.title + " and install the MIT-licensed React source.",
  })),
  {
    path: "/404",
    title: "Page not found · NDD UI",
    description: "Find NDD UI components and documentation.",
    noindex: true,
  },
]

function Main({ page }: { page: Page }) {
  if (page.path === "/404")
    return (
      <main id="content" className="hero">
        <h1>
          Page not found<span>.</span>
        </h1>
        <a className="primary" href="/components">
          Browse components →
        </a>
      </main>
    )
  if (page.path !== "/" && !page.component) return <Docs path={page.path} />
  const item = catalog.items.find((entry) => entry.name === page.component)
  const playground = renderToString(<Playground only={page.component} />, {
    identifierPrefix: "demo-",
  })
  return (
    <main id="content">
      {item ? (
        <div className="hero component-hero">
          <nav aria-label="Breadcrumb">
            <a href="/components">Components</a> / {item.title}
          </nav>
          <h1>
            {item.title}
            <span>.</span>
          </h1>
          <p>{item.description}</p>
        </div>
      ) : (
        <div className="hero home">
          <a href="/docs/license" className="badge">
            <i /> Open source · MIT license ↗
          </a>
          <h1>
            React components
            <br /> with a pulse<span>.</span>
          </h1>
          <p>
            Customize a component in your browser.
            <br /> Copy the TypeScript source into your React project.
          </p>
          <div className="actions">
            <a className="primary" href="/components">
              Browse components <span>→</span>
            </a>
            <a href="/docs">Read docs</a>
          </div>
        </div>
      )}
      <div
        id="playground"
        data-only={page.component}
        dangerouslySetInnerHTML={{ __html: playground }}
      />
      {item ? (
        <ComponentGuide name={item.name} />
      ) : (
        <div className="library-links">
          <h2>Explore the source</h2>
          {catalog.items.map((entry) => (
            <a key={entry.name} href={"/components/" + entry.name}>
              <strong>{entry.title} ↗</strong>
              <span>{entry.description}</span>
            </a>
          ))}
        </div>
      )}
    </main>
  )
}

function Site({ page }: { page: Page }) {
  const nav = renderToString(<Navigation path={page.path} />, { identifierPrefix: "nav-" })
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header>
        <a className="brand" href="/" aria-label="NDD UI home">
          <img src="/brand/ndd-ui-dark.svg" alt="NDD UI" width="102" height="36" />
        </a>
        <nav
          id="component-nav"
          aria-label="Main"
          data-path={page.path}
          dangerouslySetInnerHTML={{ __html: nav }}
        />
        <a href="/docs">Docs</a>
        <a className="github" aria-label="GitHub" href={repo}>
          GitHub ↗
        </a>
      </header>
      <Main page={page} />
      <footer>
        <a href="https://nddstudio.in">Made by NDD Studio</a>
        <nav className="legal" aria-label="Project links">
          <a href="/components">Components</a>
          <a href="/docs/contributing">Contribute</a>
          <a href="/docs/license">MIT license</a>
          <a href="/docs/terms">Terms</a>
          <a href="/docs/privacy">Privacy</a>
          <a href="/docs/cookies">Cookies</a>
          <a href="/docs/security">Security</a>
        </nav>
      </footer>
    </>
  )
}

export const origin = new URL(process.env.SITE_URL || catalog.homepage).origin
if (!origin.startsWith("https://")) throw new Error("Use an HTTPS origin for SITE_URL")

function Metadata({ page, preview }: { page: Page; preview: boolean }) {
  const { path, title, description } = page
  const url = origin + path
  const image = origin + "/social.png"
  const structured =
    path === "/"
      ? [
          { "@type": "WebSite", name: "NDD UI", url },
          {
            "@type": "SoftwareSourceCode",
            name: "NDD UI",
            url,
            description,
            codeRepository: repo,
            programmingLanguage: "TypeScript",
            license: origin + "/docs/license",
            author: { "@type": "Organization", name: "NDD Studio", url: "https://nddstudio.in" },
          },
        ]
      : [
          {
            "@type": path === "/components" ? "CollectionPage" : "TechArticle",
            url,
            headline: title,
            description,
            image,
            inLanguage: "en",
          },
        ]
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta
        name="robots"
        content={
          page.noindex || preview ? "noindex,follow" : "index,follow,max-image-preview:large"
        }
      />
      {path !== "/404" && <link rel="canonical" href={url} />}
      <meta property="og:site_name" content="NDD UI" />
      <meta
        property="og:type"
        content={path === "/" || path === "/components" ? "website" : "article"}
      />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="NDD UI — React components with a pulse" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      {!page.noindex && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": structured,
            }).replace(/</g, "\\u003c"),
          }}
        />
      )}
    </>
  )
}

export function render(template: string, path: string, preview = false) {
  const page = pages.find((entry) => entry.path === path) ?? pages[pages.length - 1]
  return template
    .replace("<title>NDD UI</title>", () =>
      renderToStaticMarkup(<Metadata page={page} preview={preview} />),
    )
    .replace('<div id="root"></div>', () => renderToStaticMarkup(<Site page={page} />))
}
