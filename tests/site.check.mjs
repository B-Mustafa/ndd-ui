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

test("each registry component has a preview, correct install instructions, example and source", () => {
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
    for (const prefix of ["r/", "r/jsx/"]) {
      const file = prefix + item.name + ".json"
      assert.ok(doc.querySelector('a[href="/' + file + '"]'))
      assert.match(JSON.parse(read(file)).files[0].content, /MIT License/)
    }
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
  assert.equal(doc.querySelector("#nav .navgroup > a").getAttribute("href"), "/components")
  const nav = doc.querySelector("#nav-components")
  const pickDemo = (name) =>
    Array.from(doc.querySelectorAll(".filmstrip button"))
      .find((b) => b.lastChild.textContent.trim() === name)
      .click()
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
  const sidebarButton = doc.querySelector(".sidebar-toggle")
  sidebarButton.click()
  await waitFor(() => doc.querySelector("#mobile[open]"))
  doc.querySelector('#mobile [aria-label="Close menu"]').click()
  await waitFor(() => !doc.querySelector("#mobile[open]"))
  window.innerWidth = 390
  window.dispatchEvent(new window.Event("resize"))
  const mobile = doc.querySelector("#mobile")
  const burger = doc.querySelector("button[aria-label='Open menu']")
  burger.click()
  await waitFor(() => mobile.open)
  const guides = mobile.querySelector(".directory-docs details")
  assert.ok(guides.open && guides.querySelector('a[href="/docs/cli"]'))
  guides.querySelector("summary").click()
  assert.ok(!guides.open)
  assert.equal(
    mobile.querySelectorAll('.directory a[href^="/components/"]').length,
    catalog.items.length,
  )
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
  const projectRow = doc.querySelector("#try .ndd-dt tbody input")
  projectRow.click()
  await waitFor(() => doc.querySelector("#try .ndd-dt-selection"))
  for (const i of [2, 3, 1]) {
    const tab = doc.querySelector("#try .switch button:nth-child(" + i + ")")
    tab.click()
    await waitFor(() => tab.getAttribute("aria-pressed") === "true")
  }
  assert.ok(doc.querySelector("#try .ndd-dt tbody input").checked)
  pickDemo("File Dropzone")
  await waitFor(() => doc.querySelector("#try .ndd-drop"))
  pickDemo("Multi Select")
  await waitFor(() => doc.querySelector("#try .ndd-multi"))
  pickDemo("Silk Field")
  await waitFor(() => doc.querySelector("#try #silk-field"))
  const code = doc.querySelector(".switch button:nth-child(2)")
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
  await waitFor(() => doc.querySelector(".manual-install button:last-child"))
  doc.querySelector(".manual-install button:last-child").click()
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
    doc.querySelector("#matches [role=option]")?.textContent.includes("Pricing plans"),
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
  pickDemo("Hyperbeam")
  await waitFor(() => doc.querySelector(".playground#hyperbeam"))
  assert.equal(doc.querySelector('[aria-label="Custom color"]').value, "#627aff")
  assert.match(doc.querySelector("#add-command").textContent, /add hyperbeam$/)
  pickDemo("Silk Field")
  await waitFor(() => doc.querySelector(".playground#silk-field"))
  assert.equal(doc.querySelector('[aria-label="Custom color"]').value, "#91e2bb")
  pickDemo("Type Tide")
  await waitFor(() => doc.querySelector('#try input[aria-label="Edit the word"]'))
  const edit = doc.querySelector('#try input[aria-label="Edit the word"]')
  const label = 'NDD $& "UI"'
  Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(edit, label)
  edit.dispatchEvent(new window.Event("input", { bubbles: true }))
  await waitFor(() =>
    doc.querySelector('#try input[type="range"]').getAttribute("aria-label").endsWith(label),
  )
  doc.querySelector("#try .switch button:nth-child(2)").click()
  await waitFor(() => doc.querySelector("#try code")?.textContent.includes(JSON.stringify(label)))
  doc.querySelector("#try .switch button:nth-child(3)").click()
  await waitFor(() =>
    doc.querySelector("#try .command-line code")?.textContent.includes("ndd-ui add type-tide"),
  )
  assert.match(doc.querySelector("#add-command").textContent, /ndd-ui add type-tide/)
  doc.querySelector("#try .method-tabs button:last-child").click()
  await waitFor(() =>
    doc.querySelector("#try .manual-install button")?.textContent.includes("Download"),
  )
  doc.querySelector("#try .switch button:first-child").click()
  await waitFor(() => doc.querySelector('#try input[aria-label="Edit the word"]')?.value === label)
  pickDemo("Silk Field")
  await waitFor(() => doc.querySelector(".playground#silk-field"))
  const filter = (name) =>
    Array.from(doc.querySelectorAll(".home-filter button"))
      .find((b) => b.textContent === name)
      .click()
  filter("Type & motion")
  await waitFor(() => doc.querySelectorAll(".sample-grid article").length === 3)
  doc.querySelector(".sample-split-flap button").click()
  await waitFor(() => doc.querySelector(".sample-split-flap").textContent.includes("LISBON"))
  filter("Backgrounds")
  await waitFor(() => doc.querySelectorAll(".sample-grid canvas").length === 13)
  filter("Interface")
  await waitFor(() => doc.querySelector(".sample-stepper"))
  assert.equal(doc.querySelectorAll(".sample-grid canvas").length, 0)
  filter("Buttons")
  await waitFor(() => doc.querySelector(".sample-relay-button button"))
  assert.equal(doc.querySelectorAll('.sample-grid[data-set="Buttons"] article').length, 11)
  doc.querySelector(".sample-relay-button button").click()
  await waitFor(() => doc.querySelector(".sample-relay-button button").textContent.includes("02"))
  doc.querySelector(".sample-ribbon-button button").click()
  await waitFor(
    () => doc.querySelector(".sample-ribbon-button button").getAttribute("aria-pressed") === "true",
  )
  doc.querySelector(".sample-glow-button button").click()
  await waitFor(() => doc.querySelector(".sample-glow-button button").textContent === "Lights off")
  doc.querySelector(".block-list button:nth-child(2)").click()
  await waitFor(() => doc.querySelector(".block-pricing"))
  doc.querySelector('[aria-label="Annual billing"]').click()
  await waitFor(() => doc.querySelector(".block-demo").textContent.includes("$180"))
  const block = doc.querySelector(".block-demo")
  const windowEl = block.querySelector(".live-window")
  block.querySelector('[aria-label="Phone"]').click()
  await waitFor(() => windowEl.style.maxWidth === "390px")
  windowEl.scrollTop = 93
  block.querySelector(".switch-source").click()
  await waitFor(() =>
    block
      .querySelector(".inline-code code")
      ?.textContent.includes("export default function Pricing"),
  )
  assert.match(block.querySelector(".inline-code code").textContent, /MIT License/)
  assert.equal(block.querySelector(".live-mat").hidden, true)
  block.querySelector(".switch-source").click()
  await waitFor(() => !block.querySelector(".live-mat").hidden)
  assert.equal(block.querySelector(".live-window").scrollTop, 93)
  assert.match(block.querySelector(".plan-total").textContent, /\$180/)
  doc.querySelector(".preset-tray button:nth-child(2)").click()
  await waitFor(() => doc.querySelector('#themes a[href*="accent=c8fc58"]'))
  assert.equal(
    doc.querySelector("#themes .theme-canvas").style.getPropertyValue("--ndd-accent"),
    "#c8fc58",
  )
  doc.querySelector('[aria-label="Next template"]').click()
  await waitFor(() => doc.querySelector(".picked strong").textContent === "Take/One")
  assert.equal(
    doc.querySelector(".sheet img:last-child").getAttribute("src"),
    "/posters/take-study.jpg",
  )
  assert.equal(doc.querySelector(".canvas-group dialog"), null)
  const template = doc.querySelector(".template-live")
  template.querySelector(".template-tabs button:last-child").click()
  await waitFor(() => template.querySelector(".ol-entry input"))
  const task = () => template.querySelectorAll(".ol-entry input")[2]
  task().click()
  await waitFor(() => task().checked)
  template.querySelector(".switch-source").click()
  await waitFor(() =>
    template
      .querySelector(".inline-code code")
      ?.textContent.includes("export default function ProductLaunch"),
  )
  template.querySelector(".switch-source").click()
  await waitFor(() => !template.querySelector(".live-mat").hidden)
  assert.ok(task().checked)
  template.querySelector('[aria-label="Restart preview"]').click()
  await waitFor(() => !task().checked)
  doc.querySelector("#install .language-picker button:last-child").click()
  await waitFor(() => doc.querySelector("#add-command").textContent.endsWith("--jsx"))
  doc.querySelector("#install .terminal-choices button:nth-child(2)").click()
  await waitFor(() =>
    doc.querySelector("#add-command").textContent.endsWith("/r/jsx/silk-field.json"),
  )
  doc.querySelector("#install .terminal-choices button:last-child").click()
  await waitFor(() =>
    doc.querySelector("#install .manual-install button")?.textContent.includes("Download JSX"),
  )
  assert.deepEqual(errors, [])
})
test("each free example has a live demo, source and a listing", () => {
  for (const group of ["blocks", "templates"]) {
    const links = pages
      .get("/" + group)
      .querySelectorAll(group === "blocks" ? ".block-title" : ".template-files a")
    assert.equal(links.length, group === "blocks" ? 12 : 2)
    for (const a of links) {
      const doc = pages.get(new URL(a.href).pathname)
      assert.ok(
        doc.querySelector(".stage .host button,.stage .host summary,.stage .host a[download]"),
      )
      assert.match(doc.querySelector("article a").href, /demo\/examples\/.+\.tsx$/)
    }
  }
})

test("install guides show released commands only, a manual path and highlighted usage code", () => {
  for (const item of catalog.items) {
    const doc = pages.get("/components/" + item.name)
    assert.equal(
      doc
        .querySelector("article")
        .textContent.includes(
          "npx shadcn@latest add " + catalog.homepage + "/r/" + item.name + ".json",
        ),
      true,
    )
    assert.ok(doc.querySelector("article").textContent.includes(item.name + ".tsx"))
    assert.ok(doc.querySelector("article .language-tsx .tok-keyword"))
    assert.equal(doc.querySelectorAll(".devices button").length, 3)
  }
})

test("component prop tables use the shipped types, defaults and required flags", () => {
  for (const { name } of catalog.items) {
    const page = pages.get("/components/" + name)
    assert.ok(page.querySelector('.guide-links a[href="#props"]'), name)
    assert.ok(page.querySelector(".prop-reference tbody tr"), name)
  }
  const table = pages.get("/components/delete-button").querySelector(".prop-reference")
  const prop = (name) =>
    Array.from(table.querySelectorAll("tbody tr")).find(
      (tr) => tr.querySelector("th code").textContent === name,
    )
  assert.equal(prop("holdDuration").lastElementChild.textContent, "1200")
  assert.equal(prop("holdDuration").querySelector("small"), null)
  assert.match(prop("holdDuration").textContent, /Milliseconds/)
  assert.equal(prop("onDelete").querySelector("small").textContent, "Required")
  assert.match(prop("onDelete").textContent, /Promise<void>/)
  assert.match(prop("labels").textContent, /type Phase =/)
  assert.match(table.textContent, /onClick/)
  assert.match(
    pages.get("/components/silk-field").querySelector(".prop-reference").textContent,
    /#ff8618/,
  )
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

test("Pro cards ship poster images only, without archives or secret product source", () => {
  const doc = pages.get("/templates")
  const canvas = doc.querySelector(".canvas-group")
  const posters = ["mare", "firth", "take"]
  assert.deepEqual(
    Array.from(canvas.querySelectorAll(".proof-choices img"), (x) => x.getAttribute("src")),
    posters.map((x) => "/posters/" + x + ".webp"),
  )
  assert.equal(canvas.querySelectorAll("a[download],iframe,script,object,embed").length, 0)
  assert.equal(canvas.querySelector("dialog"), null)
  assert.deepEqual(
    Array.from(canvas.querySelectorAll(".sheet img"), (img) => img.getAttribute("src")),
    ["/posters/firth.webp", "/posters/firth-study.jpg"],
  )
  const files = readdirSync("dist", { recursive: true })
  for (const id of posters) assert.ok(files.includes("posters/" + id + "-study.jpg"))
  for (const f of files) {
    assert.doesNotMatch(f, /\.(zip|tar|gz|jsx|tsx|map|sql)$|(?:^|\/)(private|pro|secure)\//i)
    if (f.endsWith(".js") || f.endsWith(".html") || f.endsWith(".css") || f.endsWith(".json")) {
      assert.doesNotMatch(
        read(f),
        /NDD_PRIVATE_EDITION|mare-residences|firth-links|takeone-films|SUPABASE_SERVICE_ROLE_KEY/,
      )
    }
    if (f.startsWith("r/")) assert.ok(!posters.some((x) => f.endsWith("/" + x + ".json")))
  }
})
test("Each component has a contextual index and a single page title", () => {
  for (const item of catalog.items) {
    const doc = pages.get("/components/" + item.name)
    assert.equal(
      doc.querySelector('.shelf [aria-current="page"]').getAttribute("href"),
      "/components/" + item.name,
    )
    assert.equal(
      doc.querySelectorAll('.shelf a[href^="/components/"]').length,
      catalog.items.length,
    )
  }
})

test("homepage exposes the hands-on library and carries only flattened Pro previews", () => {
  const home = pages.get("/")
  for (const id of ["try", "components", "templates", "themes", "blocks", "install"]) {
    assert.ok(home.querySelector("main #" + id), id)
  }
  assert.equal(home.querySelectorAll(".sample-grid article").length, 6)
  assert.equal(home.querySelectorAll(".sample-grid [inert]").length, 0)
  assert.equal(home.querySelectorAll(".sample-grid a[href*='view=source']").length, 6)
  assert.equal(home.querySelectorAll(".proof-choices img[src^='/posters/']").length, 3)
  assert.equal(
    home.querySelectorAll("#templates a[download], #templates iframe, #templates embed").length,
    0,
  )
  const choices = home.querySelectorAll(".terminal-pickers select option")
  assert.deepEqual(
    Array.from(choices, (option) => option.value).sort(),
    catalog.items.map((i) => i.name).sort(),
  )
})

test("the component index has a working preview and source action for every item", () => {
  const index = pages.get("/components")
  assert.ok(index.querySelector('[aria-label="Filter components"]'))
  const studies = index.querySelectorAll(".sample-grid article")
  assert.equal(studies.length, catalog.items.length)
  assert.equal(index.querySelectorAll(".sample-grid [inert]").length, 0)
  for (const item of catalog.items) {
    const entry = index.querySelector(".piece-" + item.name)
    assert.ok(entry?.querySelector("button,input,canvas"))
    assert.ok(entry.querySelector("button.quick-source"))
    assert.ok(entry.querySelector('a[href^="/components/' + item.name + '"][href*="view=source"]'))
  }
})

test("guides, component listings and detail pages use the same visible directory", () => {
  const links = (nav) => Array.from(nav.querySelectorAll("a"), (a) => a.getAttribute("href"))
  const reference = links(pages.get("/docs").querySelector("#library-sidebar"))
  const all = [...pages.keys()].filter((path) => !["/", "/404"].includes(path))
  assert.deepEqual([...reference].sort(), all.sort())
  for (const [path, page] of pages) {
    const drawer = page.querySelector("#mobile .directory")
    assert.deepEqual(links(drawer), reference, path)
    const pin = page.querySelector("#library-sidebar")
    const button = page.querySelector(".sidebar-toggle")
    if (["/", "/404", "/templates", "/themes"].includes(path)) {
      assert.equal(button.getAttribute("aria-controls"), "mobile")
      assert.equal(pin, null)
      continue
    }
    assert.equal(button.getAttribute("aria-controls"), pin.id)
    assert.equal(button.getAttribute("aria-expanded"), "true")
    assert.deepEqual(links(pin), reference, path)
    for (const location of [drawer, pin]) {
      const active = location.querySelectorAll('a[aria-current="page"]')
      assert.equal(active.length, 1, path)
      assert.equal(active[0].getAttribute("href"), path)
      assert.equal(active[0].closest("details:not([open])"), null)
    }
  }
})

test("the homepage puts motion behind the content and both footer blocks have inline previews", () => {
  const home = pages.get("/")
  assert.ok(home.querySelector(".intro > canvas.hero-background[aria-hidden=true] + .wrap h1"))
  assert.ok(home.querySelector('[aria-label="Pause background"]'))
  assert.equal(home.querySelector(".intro .lead-rotor"), null)
  const blocks = pages.get("/blocks")
  assert.equal(
    blocks.querySelectorAll(".block-card .live-window footer:is(.os-footer,.rl-base)").length,
    2,
  )
  for (const id of ["studio-footer", "alpine-footer", "session-planner", "print-index"]) {
    assert.ok(blocks.querySelector('.block-card a[href="/blocks/' + id + '"]'))
  }
})
