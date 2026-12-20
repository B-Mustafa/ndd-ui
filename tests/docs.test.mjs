import test from "node:test"
import assert from "node:assert/strict"
import { createServer } from "vite"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { JSDOM } from "jsdom"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { dirname, resolve } from "node:path"

test("relative Markdown links refer to project files", () => {
  const files = [
    "README.md",
    "SECURITY.md",
    "CONTRIBUTING.md",
    ...readdirSync("docs")
      .filter((f) => f.endsWith(".md"))
      .map((f) => "docs/" + f),
  ]
  for (const file of files) {
    const source = readFileSync(file, "utf8")
    for (const [, target] of source.matchAll(/(?:\]\(|href="|src=")([^)"]+)/g)) {
      if (!target || /^(?:https?:|mailto:|#)/.test(target)) continue
      assert.ok(existsSync(resolve(dirname(file), target.split("#")[0])), file + " → " + target)
    }
  }
})

test("all documentation pages render, and internal links are valid", async () => {
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    appType: "custom",
  })
  try {
    const { default: Docs } = await server.ssrLoadModule("/demo/docs.tsx")
    const routes = [
      "start",
      "cli",
      "components",
      "registry",
      "brand",
      "contributing",
      "security",
      "license",
      "licensing",
      "terms",
      "privacy",
      "cookies",
    ]
    for (const page of routes) {
      const html = renderToStaticMarkup(createElement(Docs, { page }))
      const root = JSDOM.fragment(html)
      assert.ok(root.querySelector("article h1")?.textContent, page)
      assert.equal(
        root.querySelector('[aria-current="page"]').getAttribute("href"),
        "#/docs/" + page,
      )
      for (const anchor of root.querySelectorAll("a")) {
        const url = anchor.getAttribute("href")
        if (url.startsWith("#/docs/")) assert.ok(routes.includes(url.slice(7)), url)
        else if (url.startsWith("/")) assert.ok(existsSync("public" + url), url)
        else assert.match(url, /^(?:https:\/\/|mailto:)/, page + " → " + url)
      }
      if (page === "license")
        assert.ok(
          root.querySelector("article").textContent.includes("Copyright (c) 2026 NDD Studio"),
        )
    }
  } finally {
    await server.close()
  }
})
