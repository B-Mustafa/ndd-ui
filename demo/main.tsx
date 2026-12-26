import { hydrateRoot } from "react-dom/client"
import { Navigation } from "./navigation"

function legacyDocs() {
  const match = /^#\/docs(?:\/([a-z-]+))?$/.exec(location.hash)
  if (!match) return false
  const slug = match[1] || "start"
  const route =
    slug === "components"
      ? "/components"
      : slug === "start" || slug === "quick-start"
        ? "/docs"
        : "/docs/" + slug
  location.replace(route + location.search)
  return true
}

if (!legacyDocs()) {
  window.addEventListener("hashchange", legacyDocs)
  const nav = document.getElementById("component-nav")!
  hydrateRoot(nav, <Navigation path={nav.dataset.path!} />, { identifierPrefix: "nav-" })
  const studio = document.getElementById("theme-studio")
  if (studio)
    import("./studio").then(({ ThemeStudio }) =>
      hydrateRoot(studio, <ThemeStudio />, { identifierPrefix: "studio-" }),
    )
  const demo = document.getElementById("playground")
  if (demo)
    import("./playground").then(({ Playground }) =>
      hydrateRoot(
        demo,
        <Playground only={demo.dataset.only} collection={demo.dataset.collection} />,
        { identifierPrefix: "demo-" },
      ),
    )

  document
    .querySelector("[data-search]")
    ?.addEventListener("click", () => window.dispatchEvent(new window.Event("ndd-search")))
  // Enhance static code examples without shipping the Markdown parser.
  for (const block of document.querySelectorAll(".reader pre")) {
    if (!navigator.clipboard?.writeText) break
    const button = document.createElement("button")
    button.className = "copy"
    button.innerText = "Copy"
    button.addEventListener("click", async () => {
      try {
        const sample =
          block.querySelector(
            'code[data-lang="' + (document.documentElement.dataset.language || "tsx") + '"]',
          ) ?? block.querySelector("code")
        await navigator.clipboard.writeText(sample!.textContent!.trimEnd())
        button.innerText = "Copied"
      } catch {
        button.innerText = "Select code to copy"
      }
      window.setTimeout(() => {
        button.innerText = "Copy"
      }, 2000)
    })
    block.prepend(button)
  }
}
