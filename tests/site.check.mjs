import test from "node:test"
import assert from "node:assert/strict"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { JSDOM } from "jsdom"

const read = (file) => readFileSync("dist/" + file, "utf8")
const catalog = JSON.parse(read("r/registry.json"))
const origin = new URL(process.env.SITE_URL || catalog.homepage).origin
const preview = process.env.VERCEL_ENV === "preview"
const noindex = ["/404", "/saved", "/docs/terms", "/docs/privacy", "/docs/cookies"]
const pages = new Map()
for (const file of readdirSync("dist", { recursive: true })) {
  if (!file.endsWith(".html")) continue
  const route = file === "index.html" ? "/" : "/" + file.replaceAll("\\", "/").slice(0, -5)
  pages.set(route, new JSDOM(read(file), { url: origin + route }).window.document)
}

test("sitemap contains exactly the public pages, with absolute URLs", () => {
  const xml = new JSDOM(read("sitemap.xml"), { contentType: "application/xml" }).window.document
  const urls = Array.from(xml.querySelectorAll("url > loc"), (tag) => tag.textContent)
  const expected = [...pages.keys()].filter((p) => !noindex.includes(p)).map((p) => origin + p)
  assert.deepEqual(urls.sort(), expected.sort())
  assert.ok(read("robots.txt").includes("Sitemap: " + origin + "/sitemap.xml"))
  for (const route of ["/", "/docs", "/components", ...noindex]) assert.ok(pages.has(route), route)
})

test("initial HTML has real content, unique metadata and the correct index policy", () => {
  const seen = new Set()
  for (const [path, doc] of pages) {
    assert.equal(doc.querySelectorAll("main h1").length, 1, path)
    assert.equal(doc.querySelectorAll("title").length, 1, path)
    assert.equal(doc.querySelector('meta[property="og:title"]').content, doc.title)
    assert.equal(doc.querySelector('meta[property="og:image"]').content, origin + "/social.png")
    assert.equal(doc.querySelector('meta[name="twitter:card"]').content, "summary_large_image")
    for (const value of [doc.title, doc.querySelector('meta[name="description"]').content]) {
      assert.ok(value && !seen.has(value), path + " " + value)
      seen.add(value)
    }
    const robots = doc.querySelector('meta[name="robots"]').content
    assert.equal(robots.startsWith("noindex"), preview || noindex.includes(path), path)
    if (path !== "/404") {
      assert.equal(doc.querySelector("link[rel=canonical]").href, origin + path)
      assert.equal(doc.querySelector('meta[property="og:url"]').content, origin + path)
    }
    if (!noindex.includes(path)) {
      const graph = JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent)
      assert.equal(graph["@graph"][0].url, origin + path)
    }
  }
})

test("static internal links, anchors and assets resolve without JavaScript", () => {
  const reachable = new Set(["/"])
  for (const path of reachable) {
    const doc = pages.get(path)
    for (const el of doc.querySelectorAll("a[href], link[href], img[src], script[src]")) {
      const url = new URL(el.href || el.src, doc.URL)
      if (url.origin !== origin) continue
      if (!pages.has(url.pathname)) {
        assert.ok(existsSync("dist" + url.pathname), path + " → " + url)
        continue
      }
      reachable.add(url.pathname)
      if (url.hash)
        assert.ok(pages.get(url.pathname).getElementById(url.hash.slice(1)), path + " → " + url)
    }
  }
  for (const path of pages.keys()) if (path !== "/404") assert.ok(reachable.has(path), path)
})

test("each registry component has a preview, installation command, example and source", () => {
  for (const item of catalog.items) {
    const doc = pages.get("/components/" + item.name)
    assert.equal(doc.querySelector("#playground").dataset.only, item.name)
    assert.ok(doc.querySelector("#" + item.name))
    assert.ok(doc.querySelector("article").textContent.includes("ndd-ui add " + item.name))
    assert.ok(
      doc
        .querySelector("article .language-tsx")
        .textContent.includes(item.files[0].path.split("/").pop().slice(0, -4)),
    )
    assert.ok(doc.querySelector('a[href$="' + item.files[0].path + '"]'))
  }
})

test("the built client hydrates, opens navigation and updates playground code", async (t) => {
  const dom = new JSDOM(read("index.html"), { url: origin, pretendToBeVisual: true })
  const { window } = dom
  const doc = window.document
  window.HTMLCanvasElement.prototype.getContext = () => null
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} })
  const globals = {
    window,
    document: doc,
    location: window.location,
    Node: window.Node,
    Element: window.Element,
    MutationObserver: window.MutationObserver,
  }
  Object.assign(globalThis, globals)
  window.HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "")
  }
  window.HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open")
  }
  const errors = []
  const report = console.error
  console.error = (...parts) => {
    errors.push(parts.join(" "))
  }
  window.addEventListener("error", (event) => errors.push(event.message))
  t.after(() => {
    console.error = report
    dom.window.close()
    for (const key in globals) Reflect.deleteProperty(globalThis, key)
  })
  const bundle = doc.querySelector('script[type="module"]').getAttribute("src")
  const nav = doc.querySelector("#component-nav button")
  const code = doc.querySelector(".switch button:nth-child(2)")
  await import("../dist" + bundle)
  const waitFor = async (predicate) => {
    for (let i = 0; i < 60; i++) {
      if (predicate()) return
      await new Promise((resolve) => setTimeout(resolve, 20))
    }
    assert.fail(errors.join("\n") || String(predicate))
  }
  nav.click()
  await waitFor(() => nav.getAttribute("aria-expanded") === "true")
  assert.ok(doc.querySelector("#panel-components a[href='/components/orbit']"))
  nav.click()
  await waitFor(() => nav.getAttribute("aria-expanded") === "false")
  window.innerWidth = 390
  window.dispatchEvent(new window.Event("resize"))
  const mobile = doc.querySelector("#mobile")
  const burger = doc.querySelector("button[aria-label='Open menu']")
  burger.click()
  await waitFor(() => mobile.open)
  assert.equal(mobile.querySelectorAll("summary").length, 4)
  mobile.querySelector("summary").click()
  assert.ok(mobile.querySelector("details[open] a[href='/components/orbit']"))
  mobile.querySelector(".find").click()
  await waitFor(() => !mobile.open && doc.querySelector("#command[open]"))
  const closeSearch = doc.querySelector("#command button[aria-label='Close search']")
  assert.ok(closeSearch.querySelector("svg"))
  assert.ok(closeSearch.querySelector("kbd"))
  closeSearch.click()
  await waitFor(() => !doc.querySelector("#command[open]"))
  burger.click()
  await waitFor(() => mobile.open)
  mobile.querySelector("button[aria-label='Close menu']").click()
  await waitFor(() => !mobile.open)
  const customize = doc.querySelector("[data-action='tune']")
  customize.getClientRects = () => [{ width: 40, height: 40 }]
  customize.click()
  await waitFor(() => doc.querySelector("#inspector.shown"))
  for (const key of ["speed", "density"]) {
    const slider = doc.getElementById("control-" + key)
    assert.equal(slider.labels[0].control, slider)
    assert.ok(slider.labels[0].textContent.toLowerCase().startsWith(key))
  }
  doc
    .getElementById("control-speed")
    .dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
    )
  await waitFor(() => customize.getAttribute("aria-expanded") === "false")
  assert.equal(doc.activeElement, customize)
  burger.click()
  await waitFor(() => mobile.open)
  window.innerWidth = 1280
  window.dispatchEvent(new window.Event("resize"))
  await waitFor(() => !mobile.open)
  const widthButtons = doc.querySelectorAll(".devices button")
  for (const [i, size] of [
    [2, "390px"],
    [1, "768px"],
    [0, ""],
  ]) {
    widthButtons[i].click()
    await waitFor(() => doc.querySelector(".preview-surface")?.style.maxWidth === size)
    assert.equal(widthButtons[i].getAttribute("aria-pressed"), "true")
  }
  const mint = doc.querySelector('button[aria-label="Mint"]')
  mint.click()
  await waitFor(() => mint.getAttribute("aria-pressed") === "true")
  doc.querySelector(".switch button:nth-child(3)").click()
  await waitFor(
    () =>
      doc.querySelector(".command-line code")?.textContent ===
      "npx github:B-Mustafa/ndd-ui add silk-field",
  )
  doc.querySelector(".method-tabs button:nth-child(2)").click()
  await waitFor(
    () =>
      doc.querySelector(".command-line code")?.textContent ===
      "npx shadcn@latest add " + catalog.homepage + "/r/silk-field.json",
  )
  doc.querySelector(".method-tabs button:last-child").click()
  await waitFor(() => doc.querySelector(".manual"))
  doc.querySelector(".manual").click()
  await waitFor(() =>
    doc.querySelector(".stage code")?.textContent.includes("export function SilkField"),
  )
  doc.querySelector(".switch button:first-child").click()
  await waitFor(
    () => doc.querySelector('button[aria-label="Mint"]')?.getAttribute("aria-pressed") === "true",
  )
  code.click()
  await waitFor(() => doc.querySelector(".stage code")?.textContent.includes("#91e2bb"))
  await waitFor(() => doc.querySelector(".stage .tok-keyword"))
  doc.querySelector(".playground .saveitem").click()
  await waitFor(() => window.localStorage.getItem("nddui-saved") === '["silk-field"]')
  doc.querySelector(".tools button[aria-label='Switch to light mode']").click()
  await waitFor(() => doc.documentElement.dataset.theme === "light")
  window.dispatchEvent(
    new window.KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true }),
  )
  await waitFor(() => doc.querySelector("#command[open]"))
  const input = doc.querySelector("#command input")
  Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(
    input,
    "pricing",
  )
  input.dispatchEvent(new window.Event("input", { bubbles: true }))
  await waitFor(() =>
    doc.querySelector("#matches [role=option]")?.textContent.includes("Pricing toggle"),
  )
  doc.querySelector("#command button[aria-label='Close search']").click()
  await waitFor(() => !doc.querySelector("#command[open]"))
  doc.querySelector(".file-actions > button:last-of-type").click()
  await waitFor(() =>
    doc.querySelector(".stage code")?.textContent.includes("export function SilkField"),
  )
  assert.equal(
    doc.querySelector(".stage code").textContent,
    readFileSync("registry/ui/silk-field.tsx", "utf8"),
  )
  const jsxSource = JSON.parse(read("r/jsx/silk-field.json")).files[0].content
  doc.querySelector(".file-actions .language-picker button:last-child").click()
  await waitFor(() => doc.querySelector(".stage code")?.textContent === jsxSource)
  assert.equal(window.localStorage.getItem("nddui-language"), "jsx")
  assert.equal(doc.querySelector(".source-name").textContent, "silk-field.jsx")
  doc.querySelector(".switch button:nth-child(3)").click()
  await waitFor(
    () =>
      doc.querySelector(".command-line code")?.textContent ===
      "npx github:B-Mustafa/ndd-ui add silk-field --jsx",
  )
  doc.querySelector(".method-tabs button:nth-child(2)").click()
  await waitFor(() =>
    doc.querySelector(".command-line code")?.textContent.endsWith("/r/jsx/silk-field.json"),
  )
  doc.querySelector(".install-title .language-picker button:first-child").click()
  await waitFor(() => doc.documentElement.dataset.language === "tsx")
  code.click()
  await waitFor(() => doc.querySelector(".file-actions"))
  doc.querySelector('button[aria-label="Expand preview"]').click()
  await waitFor(() => doc.querySelector(".playground.full"))
  window.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }))
  await waitFor(() => !doc.querySelector(".playground.full"))
  assert.deepEqual(errors, [])
})
test("each free example has a live demo, source and a listing", () => {
  for (const group of ["blocks", "templates"]) {
    const links = pages.get("/" + group).querySelectorAll(".tile a")
    assert.equal(links.length, group === "blocks" ? 3 : 2)
    for (const a of links) {
      const doc = pages.get(new URL(a.href).pathname)
      assert.ok(doc.querySelector(".stage .host button,.stage .host summary"))
      assert.match(doc.querySelector("article a").href, /demo\/examples\/.+\.tsx$/)
    }
  }
})

test("each install guide renders both commands, a manual path and highlighted usage code", () => {
  for (const item of catalog.items) {
    const doc = pages.get("/components/" + item.name)
    assert.ok(
      doc
        .querySelector("article")
        .textContent.includes(
          "npx shadcn@latest add " + catalog.homepage + "/r/" + item.name + ".json",
        ),
    )
    assert.ok(doc.querySelector("article").textContent.includes(item.name + ".tsx"))
    assert.ok(doc.querySelector("article .language-tsx .tok-keyword"))
    assert.equal(doc.querySelectorAll(".devices button").length, 3)
  }
})

test("highlighted JSX cannot inherit the homepage badge or other UI classes", () => {
  for (const [path, doc] of pages) {
    const nodes = doc.querySelectorAll("pre code span")
    for (const node of nodes) assert.match(node.className, /^tok-[a-z0-9-]+$/, path)
  }
  const code = pages.get("/components/prism-fold").querySelector(".language-tsx")
  assert.ok(code.querySelector(".tok-tag"))
  assert.equal(code.querySelector(".tag"), null)
})

test("Theme Studio has an example for every published component before hydration", () => {
  const doc = pages.get("/themes")
  assert.ok(doc.querySelector("#theme-studio #hex"))
  assert.deepEqual(
    Array.from(doc.querySelectorAll("#theme-studio optgroup option"), (o) => o.value).sort(),
    catalog.items.map((i) => i.name).sort(),
  )
  assert.ok(doc.querySelector("a[href='/themes']"))
  assert.ok(doc.querySelector("#theme-studio a[download]"))
})
