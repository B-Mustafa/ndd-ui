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
    const { default: Docs, guides } = await server.ssrLoadModule("/demo/docs.tsx")
    const { pages } = await server.ssrLoadModule("/demo/site.tsx")
    const routes = pages.map((page) => page.path)
    for (const [path] of guides) {
      const html = renderToStaticMarkup(createElement(Docs, { path }))
      const root = JSDOM.fragment(html)
      assert.ok(root.querySelector("article h1")?.textContent, path)
      assert.equal(root.querySelector('[aria-current="page"]').getAttribute("href"), path)
      for (const anchor of root.querySelectorAll("a")) {
        const url = anchor.getAttribute("href")
        if (url.startsWith("/")) assert.ok(routes.includes(url) || existsSync("public" + url), url)
        else assert.match(url, /^(?:https:\/\/|mailto:)/, path + " → " + url)
      }
      if (path === "/docs/license")
        assert.ok(
          root.querySelector("article").textContent.includes("Copyright (c) 2026 NDD Studio"),
        )
    }
  } finally {
    await server.close()
  }
})

test("the library, shortcuts and shared settings resolve to real pages", async () => {
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    appType: "custom",
  })
  try {
    const { settingsFromUrl, previewWidth } = await server.ssrLoadModule("/demo/playground.tsx")
    const { destinations } = await server.ssrLoadModule("/demo/catalog.ts")
    const { pages } = await server.ssrLoadModule("/demo/site.tsx")
    for (const x of destinations)
      assert.ok(
        pages.some((p) => p.path === x.path),
        x.path,
      )
    assert.equal(previewWidth("?width=390"), 390)
    assert.equal(previewWidth("?width=768"), 768)
    assert.equal(previewWidth("?width=10000"), 0)
    assert.equal(previewWidth("?width=390px"), 0)
    const val = settingsFromUrl("?color=91e2bb&speed=1.5&density=60&paused=1")
    assert.deepEqual(val, { color: "#91e2bb", speed: 1.5, density: 60, paused: true })
    const hero = "?banner=1&density=76"
    assert.equal(settingsFromUrl(hero, undefined, "rotor-field").banner, true)
    assert.equal(settingsFromUrl(hero, undefined, "silk-field").banner, undefined)
    assert.deepEqual(
      settingsFromUrl("?color=%22%3E&speed=Infinity&density=-1"),
      settingsFromUrl(""),
    )
  } finally {
    await server.close()
  }
})

test("Order desk copy includes the data table in both languages", async () => {
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    appType: "custom",
  })
  try {
    const { loadFile } = await server.ssrLoadModule("/demo/preview.tsx")
    for (const lang of ["tsx", "jsx"]) {
      const source = await loadFile({ group: "blocks", id: "order-desk" }, lang)
      assert.match(source, /^"use client"/)
      assert.equal(source.match(/MIT License/g)?.length, 1)
      assert.doesNotMatch(source, /registry\/ui\/data-table/)
      assert.match(source, /export function DataTable/)
      assert.match(source, /export default function OrderDesk/)
      assert.equal(source.includes("type DataColumn"), lang === "tsx")
    }
  } finally {
    await server.close()
  }
})
