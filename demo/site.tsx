import { renderToStaticMarkup, renderToString } from "react-dom/server"
import { Sidebar, hasSidebar } from "./sidebar"
import catalog from "../registry.json"
import Docs, { ComponentGuide, guides } from "./docs"
import { Navigation, Brand } from "./navigation"
import { ThemeStudio } from "./studio"
import { Playground } from "./playground"
import { items, collections, repo } from "./catalog"

export interface Page {
  path: string
  title: string
  description: string
  component?: string
  collection?: string
  noindex?: boolean
}

export const pages: Page[] = [
  {
    path: "/",
    title: "NDD UI — Open-source React components, blocks and templates",
    description:
      "Try a responsive data table, file dropzone, searchable multi-select and animated backgrounds. Copy JSX or TSX, or install with npx. Free under MIT.",
  },
  {
    path: "/themes",
    title: "Theme Studio · React theme editor · NDD UI",
    description:
      "Choose an accent, typeface, radius and spacing. Try the theme on live React components and export the CSS variables.",
  },
  ...guides.map(([path, name, , , description, index]) => ({
    path,
    collection: path === "/components" ? "components" : undefined,
    title: (path === "/components" ? "React component library" : name) + " · NDD UI",
    description,
    noindex: index === false,
  })),
  ...collections.slice(1).map((group) => ({
    path: "/" + group.id,
    collection: group.id,
    title: (group.id === "templates" ? "React " : "Free React ") + group.label + " · NDD UI",
    description: group.desc,
  })),
  {
    path: "/saved",
    collection: "saved",
    title: "Saved items · NDD UI",
    description: "Your bookmarked components, blocks and templates in this browser.",
    noindex: true,
  },
  ...items
    .filter((x) => x.group !== "components")
    .map((item) => ({
      path: item.path,
      component: item.id,
      title:
        item.label + " · React " + (item.group === "blocks" ? "block" : "template") + " · NDD UI",
      description:
        item.desc +
        ". Try this interactive React example and copy its standalone JSX or TSX source under the MIT license.",
    })),
  ...catalog.items.map((item) => ({
    path: "/components/" + item.name,
    component: item.name,
    title:
      item.title +
      " · React " +
      ({
        "file-dropzone": "file picker with drag and drop",
        "data-table": "sortable table with filters and CSV export",
        "multi-select": "searchable multi-select combobox",
        "rotor-field": "interactive canvas background",
        "detent-slider": "animated range input",
        "latch-button": "rocker toggle",
        "fan-deck": "swipeable carousel",
        "type-tide": "variable font animation",
        "vinyl-dial": "rotary slider",
        "split-flap": "split-flap text animation",
        "delete-button": "animated delete button",
        hyperbeam: "animated light tunnel",
        "melt-gradient": "animated gradient background",
        eclipse: "animated eclipse background",
        "zip-button": "animated zipper toggle",
        "iris-button": "animated reveal button",
        "launch-button": "animated launch button",
        "polar-veil": "animated aurora background",
        keyscape: "interactive isometric background",
        "ripple-glass": "interactive liquid gradient",
        "silk-field": "animated background",
        "relay-button": "animated next button",
        "ribbon-button": "animated bookmark toggle",
        "carbon-copy": "copy to clipboard button",
        "pixel-heart": "animated like button",
        "tape-button": "cassette play button",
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
  if (page.path === "/themes")
    return (
      <main id="content" className="wrap studio-page">
        <div
          id="theme-studio"
          dangerouslySetInnerHTML={{
            __html: renderToString(<ThemeStudio />, { identifierPrefix: "studio-" }),
          }}
        />
      </main>
    )
  if (page.path === "/404")
    return (
      <main id="content" className="hero inside">
        <h1>
          Page not found<span>.</span>
        </h1>
        <div className="cta">
          <a href="/components" className="btn primary">
            Browse components →
          </a>
        </div>
      </main>
    )
  if (!page.collection && !page.component && page.path !== "/") return <Docs path={page.path} />
  const item = items.find((x) => x.id === page.component)
  const group = collections.find((x) => x.id === (item?.group || page.collection))
  const preview = renderToString(
    <Playground only={page.component} collection={page.collection} />,
    { identifierPrefix: "demo-" },
  )
  const registered = catalog.items.find((x) => x.name === page.component)
  return (
    <main
      id="content"
      className={
        page.collection === "templates"
          ? "collection template-room wrap"
          : page.collection
            ? "collection library-layout wrap"
            : item
              ? "detail library-layout wrap"
              : ""
      }
    >
      {hasSidebar(page.path) && <Sidebar path={page.path} />}
      {(item || page.collection) && (
        <>
          {page.collection !== "templates" && (
            <nav aria-label="Breadcrumb" className="crumb">
              <a href="/">NDD UI</a>
              <span>/</span>
              {item ? <a href={"/" + item.group}>{group?.label}</a> : "Library"}
            </nav>
          )}
          <h1>{item?.label || group?.label || "Saved items"}</h1>
          {page.collection !== "templates" && (
            <p>{registered?.description || item?.desc || group?.desc || page.description}</p>
          )}
        </>
      )}
      <div
        id="playground"
        data-only={page.component}
        data-collection={page.collection}
        dangerouslySetInnerHTML={{ __html: preview }}
      />
      {registered ? (
        <ComponentGuide name={registered.name} />
      ) : item ? (
        <div className="reader example-guide">
          <article>
            <h2>Use this {item.group === "blocks" ? "block" : "template"}</h2>
            {item.group === "blocks" && <p>{blockGuide[item.id]}</p>}
            <p>
              Choose Code and copy the complete example into{" "}
              <code data-lang="tsx">{item.id}.tsx</code>
              <code data-lang="jsx">{item.id}.jsx</code>. Import its default export in your React
              project. The labels and data are examples you can edit. This preview runs locally in
              the browser.
            </p>
            <p>
              <a href={repo + "/blob/main/demo/examples/" + item.id + ".tsx"}>TypeScript source</a>{" "}
              · <a href="/docs/license">MIT license</a> ·{" "}
              <a href={"/" + item.group}>All {item.group}</a>
            </p>
          </article>
        </div>
      ) : null}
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
      <div id="component-nav" data-path={page.path} dangerouslySetInnerHTML={{ __html: nav }} />
      <Main page={page} />
      {page.path === "/" ? (
        <footer className="wrap home-footer">
          <div>
            <Brand />
            <a href="https://nddstudio.in">By NDD Studio ↗</a>
          </div>
          <nav aria-label="Explore">
            <b>Library</b>
            <a href="/components">Components</a>
            <a href="/blocks">Blocks</a>
            <a href="/templates">Templates</a>
            <a href="/themes">Theme Studio</a>
            <a href="/saved">Saved items</a>
          </nav>
          <nav aria-label="Developers">
            <b>Developers</b>
            <a href="/docs">Quick start</a>
            <a href="/docs/cli">CLI</a>
            <a href="/docs/registry">Registry</a>
            <a href="/docs/contributing">Contribute</a>
            <a href={repo}>GitHub ↗</a>
          </nav>
          <nav aria-label="Project links">
            <b>Project</b>
            <a href="/docs/license">MIT license</a>
            <a href="/docs/terms">Terms</a>
            <a href="/docs/privacy">Privacy</a>
            <a href="/docs/cookies">Cookies</a>
            <a href="/docs/security">Security</a>
          </nav>
        </footer>
      ) : (
        <footer className="wrap">
          <Brand />
          <a className="credit" href="https://nddstudio.in">
            By NDD Studio
          </a>
          <nav className="legal" aria-label="Project links">
            <a href="/components">Components</a>
            <a href="/blocks">Blocks</a>
            <a href="/templates">Templates</a>
            <a href="/themes">Theme Studio</a>
            <a href="/docs">Docs</a>
            <button data-search>Search</button>
            <a href="/docs/contributing">Contribute</a>
            <a href="/docs/license">MIT license</a>
            <a href="/docs/terms">Terms</a>
            <a href="/docs/privacy">Privacy</a>
            <a href="/docs/cookies">Cookies</a>
            <a href="/docs/security">Security</a>
          </nav>
        </footer>
      )}
      <div id="notice" role="status" aria-live="polite"></div>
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
            programmingLanguage: ["JavaScript", "TypeScript"],
            license: origin + "/docs/license",
            author: { "@type": "Organization", name: "NDD Studio", url: "https://nddstudio.in" },
          },
        ]
      : [
          {
            "@type": page.collection ? "CollectionPage" : "TechArticle",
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
      <meta property="og:type" content={path === "/" || page.collection ? "website" : "article"} />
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

const blockGuide: Record<string, string> = {
  "order-desk":
    "Select an order number to view its packing slip, or check several orders to update them together. The copied block includes Data Table. Replace the sample orders and stock, then connect update and undo to your backend. The preview never ships orders or changes a store.",
  "print-index":
    "Edit issues to change the stock, ink and copy. Replace Print with a cover of your own. The flip button works with a pointer or a keyboard.",
  "studio-footer":
    "Set your own email addresses, IANA time zones and opening hours. The example displays local time and uses placeholder email addresses.",
  "alpine-footer":
    "The valleys are original illustrations. Change the palettes in valleys and edit the footer credits. Save landscape downloads the current illustration locally.",
  "session-planner":
    "Set the event date and UTC session times in the file. Export generates a local .ics file for the selected sessions. The example does not register guests.",

  "poster-hero":
    "Edit events to replace the dates, workshop details and ink colors. The artwork is drawn inside the file.",
  "key-studio":
    "Set finishes and prices in the example. The bag is a local selection. Connect it to your own cart to accept orders.",
  "feature-tour":
    "Replace the sample arrays with seven daily values per metric. Select a day twice to return to the weekly total.",
  "project-estimate":
    "Set your own sample rates in options and services. The brief downloads locally as a text file.",
  team: "Edit people and the available roles. Copy list exports a plain-text roster. This example sends no invitations and changes no permissions.",
  pricing:
    "Edit plans to set your own rates. The selection updates the summary locally and does not collect payment.",
  faq: "Edit the questions and instructions in answers. Film draws a 35 mm strip with a highlighted frame for each open answer.",
}

export function render(template: string, path: string, preview = false) {
  const page = pages.find((entry) => entry.path === path) ?? pages[pages.length - 1]
  return template
    .replace("<title>NDD UI</title>", () =>
      renderToStaticMarkup(<Metadata page={page} preview={preview} />),
    )
    .replace('<div id="root"></div>', () => renderToStaticMarkup(<Site page={page} />))
}
