import { ComponentIndex, effectColors, Filmstrip, HomeSections } from "./home"
import { effects, Example, readSample, type SampleState } from "./showcase"
import { Canvas, PosterLink } from "./canvas"
import { useEffect, useRef, useState } from "react"
import { useLanguage, LanguagePicker } from "./language"
import { Installer } from "./installer"
import { Code } from "./code"
import { items, type Entry } from "./catalog"
import { Icon } from "./icons"
import { Save, useSaved, notice } from "./preferences"

const raw = import.meta.glob<string>(
  [
    "../registry/ui/*.tsx",
    "./examples/portfolio.tsx",
    "./examples/launch.tsx",
    "./examples/poster-hero.tsx",
    "./examples/key-studio.tsx",
    "./examples/feature-tour.tsx",
    "./examples/project-estimate.tsx",
    "./examples/faq.tsx",
    "./examples/team.tsx",
    "./examples/pricing.tsx",
  ],
  {
    query: "?raw",
    import: "default",
  },
)
const rawJsx = import.meta.glob<string>(
  [
    "../registry/ui/*.tsx",
    "./examples/portfolio.tsx",
    "./examples/launch.tsx",
    "./examples/poster-hero.tsx",
    "./examples/key-studio.tsx",
    "./examples/feature-tour.tsx",
    "./examples/project-estimate.tsx",
    "./examples/faq.tsx",
    "./examples/team.tsx",
    "./examples/pricing.tsx",
  ],
  {
    query: "?ndd-jsx",
    import: "default",
  },
)
const samples = import.meta.glob<string>("./samples/*.tsx", {
  query: "?raw",
  import: "default",
  eager: true,
})
const devices = [
  { icon: "desktop", label: "Fit to preview", width: 0 },
  { icon: "tablet", label: "Tablet", width: 768 },
  { icon: "phone", label: "Phone", width: 390 },
] as const
export function previewWidth(query: string) {
  const width = new URLSearchParams(query).get("width")
  return devices.find((d) => String(d.width) === width)?.width ?? 0
}
const colors = ["#ff8618", "#eeeef2", "#b5d7ff", "#d4b6fa", "#91e2bb"]
const defaults = { color: colors[0], speed: 0.8, density: 48, paused: false }
type Settings = typeof defaults
const fill = { height: "100%", aspectRatio: "auto" }
const componentName = (name: string) =>
  name
    .split("-")
    .map((s) => s[0].toUpperCase() + s.slice(1))
    .join("")

export function settingsFromUrl(query: string, fallbackColor = defaults.color): Settings {
  const params = new URLSearchParams(query)
  const color = params.get("color") || ""
  const value = (key: "density" | "speed", min: number, max: number, scale: number) => {
    const s = params.get(key)
    const n = Number(s)
    return s && Number.isFinite(n) && n >= min && n <= max
      ? Math.round(n * scale) / scale
      : defaults[key]
  }
  return {
    color: /^[0-9a-f]{6}$/i.test(color) ? "#" + color : fallbackColor,
    density: value("density", 8, 96, 1),
    speed: value("speed", 0, 3, 10),
    paused: params.get("paused") === "1",
  }
}

export function usage(item: Entry, settings: Settings, live?: SampleState) {
  const sample = samples["./samples/" + item.id + ".tsx"]
  if (sample) {
    const standalone = sample.replace("../../registry/ui/", "@/components/ui/")
    if (!live) return standalone
    // Use a function replacement so text containing $& or $' stays literal.
    return standalone.replace(
      /^const initial = .+$/m,
      () => "const initial = " + JSON.stringify(live),
    )
  }
  const name = componentName(item.id)
  const { color, speed, density, paused } = settings
  const body =
    ' color="' +
    color +
    '" density={' +
    density +
    "} speed={" +
    speed +
    "}" +
    (paused ? " paused" : "") +
    " />"
  return (
    '"use client"\n\nimport { ' +
    name +
    ' } from "@/components/ui/' +
    item.id +
    '"\n\nexport default function Example() {\n  return (\n    <' +
    name +
    body +
    "\n  )\n}"
  )
}

function Tile({ item }: { item: Entry }) {
  const [hover, setHover] = useState(false)
  const Effect = effects[item.id]
  return (
    <article
      className="tile"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <div className="mini" inert aria-hidden="true">
        {Effect ? (
          <Effect color={effectColors[item.id]} style={fill} density={32} paused={!hover} />
        ) : (
          <div className={"host " + item.group + " demo-" + item.id}>
            <Example item={item} />
          </div>
        )}
      </div>
      <a className="caption" href={item.path}>
        <b>{item.label}</b>
        <span>{item.desc}</span>
      </a>
      <Save item={item} />
    </article>
  )
}

const categories = {
  All: items.filter((item) => item.group === "blocks"),
  Marketing: items.filter((item) => ["poster-hero", "pricing", "faq"].includes(item.id)),
  Commerce: items.filter((item) => ["key-studio", "project-estimate"].includes(item.id)),
  Application: items.filter((item) => ["feature-tour", "team"].includes(item.id)),
}
function PageBlocks() {
  const [category, filter] = useState<keyof typeof categories>("All")
  const language = useLanguage()
  const [copying, copy] = useState("")
  async function copyBlock(item: Entry) {
    const path = "./examples/" + item.id + ".tsx"
    const load = language.value === "jsx" ? rawJsx : raw
    copy(item.id)
    try {
      const source = await load[path]()
      await navigator.clipboard.writeText(source)
      notice(item.label + " copied · " + language.value.toUpperCase())
    } catch {
      notice("Open Code to select the source manually.")
    } finally {
      copy("")
    }
  }
  return (
    <div className="page-blocks">
      <div className="block-controls">
        <div role="group" aria-label="Filter blocks" className="block-tabs">
          {(Object.keys(categories) as Array<keyof typeof categories>).map((key) => (
            <button
              type="button"
              key={key}
              aria-pressed={category === key}
              onClick={() => filter(key)}
            >
              {key}
              <span>{categories[key].length}</span>
            </button>
          ))}
        </div>
        <LanguagePicker {...language} />
      </div>
      {categories.All.map((item) => (
        <article
          key={item.id}
          className="block-card"
          hidden={!categories[category].includes(item)}
          aria-label={item.label}
        >
          <div className="block-bar">
            <a className="block-title" href={item.path}>
              {item.label}
              <Icon name="arrow" size={16} />
            </a>
            <Save item={item} />
            <a
              href={item.path + "?view=source&lang=" + language.value}
              aria-label={"View " + item.label + " source"}
            >
              <Icon name="code" size={18} /> <span>Code</span>
            </a>
            <button
              type="button"
              aria-label={"Copy " + item.label + " " + language.value.toUpperCase()}
              disabled={!!copying}
              onClick={() => copyBlock(item)}
            >
              <Icon name="copy" size={16} />{" "}
              <span>{copying === item.id ? "Copying…" : "Copy"}</span>
            </button>
          </div>
          <Example item={item} />
        </article>
      ))}
    </div>
  )
}

function Gallery({ category }: { category: string }) {
  const saved = useSaved()
  const list =
    category === "saved"
      ? saved
          .slice()
          .reverse()
          .flatMap((id) => items.filter((x) => x.id === id))
      : items.filter((x) => x.group === category)
  return list.length ? (
    <div className="tiles">
      {list.map((x) => (
        <Tile key={x.id} item={x} />
      ))}
    </div>
  ) : (
    <div className="blank">
      <Icon name="bookmark" size={30} />
      <h2>No saved items yet</h2>
      <p>Use a bookmark button to keep an example in this browser.</p>
      <a className="btn primary" href="/components">
        Browse components
      </a>
    </div>
  )
}

function SettingsPanel({
  value,
  change,
  reduced,
  defaultColor,
}: {
  defaultColor: string
  value: Settings
  change: (v: Settings) => void
  reduced: boolean
}) {
  const [tune, show] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const running = !value.paused && !reduced && value.speed > 0
  const play = () => change({ ...value, paused: running, speed: value.speed || defaults.speed })
  function dismiss(event: React.KeyboardEvent) {
    if (tune && event.key === "Escape" && toggle.current?.getClientRects().length) {
      event.preventDefault()
      show(false)
      toggle.current.focus()
    }
  }
  return (
    <>
      <button
        ref={toggle}
        data-action="tune"
        aria-label={tune ? "Close customization" : "Customize"}
        aria-expanded={tune}
        aria-controls="inspector"
        onClick={() => show(!tune)}
        onKeyDown={dismiss}
      >
        <Icon name={tune ? "close" : "settings"} />
      </button>
      <div className={"inspector" + (tune ? " shown" : "")} id="inspector" onKeyDown={dismiss}>
        <div className="controls-top">
          <b>Customize</b>
          <button
            aria-label="Reset settings"
            title="Reset settings"
            onClick={() => change({ ...defaults, color: defaultColor })}
          >
            <Icon name="reset" size={16} />
          </button>
        </div>
        <div className="tone">Color</div>
        <div className="swatches">
          {colors.map((color, i) => (
            <button
              key={color}
              aria-label={["Orange", "White", "Blue", "Lavender", "Mint"][i]}
              aria-pressed={value.color === color}
              style={{ background: color }}
              onClick={() => change({ ...value, color })}
            />
          ))}
          <input
            aria-label="Custom color"
            type="color"
            value={value.color}
            onChange={(e) => change({ ...value, color: e.target.value })}
          />
        </div>
        {(["speed", "density"] as const).map((key) => (
          <label key={key} htmlFor={"control-" + key}>
            {key === "speed" ? "Speed" : "Density"}
            <span aria-hidden="true">{value[key]}</span>
            <input
              id={"control-" + key}
              type="range"
              value={value[key]}
              min={key === "speed" ? 0 : 8}
              max={key === "speed" ? 3 : 96}
              step={key === "speed" ? 0.1 : 1}
              onChange={(e) => change({ ...value, [key]: e.target.valueAsNumber })}
            />
          </label>
        ))}
        <div className="anim">
          {reduced ? "Reduced motion is on" : "Animate"}
          <button
            role="switch"
            aria-label="Animate"
            disabled={reduced}
            aria-checked={running}
            onClick={play}
          />
        </div>
      </div>
      {!reduced && (
        <button className="pause" aria-label={running ? "Pause" : "Play"} onClick={play}>
          <Icon name={running ? "pause" : "play"} size={17} />
        </button>
      )}
    </>
  )
}

function Workspace({
  select,
  item,
  settings,
  change,
}: {
  select?: (id: string) => void
  item: Entry
  settings: Settings
  change: (v: Settings) => void
}) {
  const [page, setPage] = useState<"preview" | "code" | "install">("preview")
  const [live, setLive] = useState<SampleState>()
  const code = page === "code"
  const [width, resize] = useState<number>(0)
  const [pixels, measure] = useState(0)
  const frame = useRef<HTMLDivElement>(null)
  const codeButton = useRef<HTMLButtonElement>(null)
  const openCode = (source: boolean) => {
    showSource(source)
    setPage("code")
    codeButton.current?.focus({ preventScroll: true })
  }
  useEffect(() => {
    resize(previewWidth(location.search))
    setLive(readSample(item.id, select ? "" : location.search))
    if (!select && new URLSearchParams(location.search).get("view") === "source") {
      showSource(true)
      setPage("code")
    }
  }, [select, item.id])
  useEffect(() => {
    if (!frame.current || !window.ResizeObserver) return
    const observer = new ResizeObserver(([entry]) => measure(Math.round(entry.contentRect.width)))
    observer.observe(frame.current)
    return () => observer.disconnect()
  }, [page])

  const [source, showSource] = useState(item.group !== "components")
  const language = useLanguage()
  const lang = language.value
  const [files, setFiles] = useState<Partial<Record<"jsx" | "tsx", string>>>({})
  const text = files[lang] ?? ""
  const [error, fail] = useState(false)
  const [full, expand] = useState(false)
  const [reduced, reduce] = useState(false)
  const panel = useRef<HTMLElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const Effect = effects[item.id]
  const isComponent = item.group === "components"
  const displayed = source ? text : usage(item, settings, live)
  const fullLabel = full ? "Exit full screen" : "Expand preview"
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => reduce(media.matches)
    sync()
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [])
  useEffect(() => {
    if (!source || text) return
    const path = (isComponent ? "../registry/ui/" : "./examples/") + item.id + ".tsx"
    let cancelled = false
    fail(false)
    const loadSource = lang === "jsx" ? rawJsx : raw
    loadSource[path]()
      .then((value) => {
        if (!cancelled) setFiles((current) => ({ ...current, [lang]: value }))
      })
      .catch(() => {
        if (!cancelled) fail(true)
      })
    return () => {
      cancelled = true
    }
  }, [source, text, item, isComponent, lang])
  useEffect(() => {
    if (!full) return
    const element = panel.current!
    const outside: HTMLElement[] = []
    for (
      let node: HTMLElement | null = element;
      node && node !== document.body;
      node = node.parentElement
    ) {
      for (const sibling of node.parentElement!.children) {
        if (
          sibling instanceof window.HTMLElement &&
          sibling !== node &&
          sibling.id !== "notice" &&
          !sibling.inert
        ) {
          sibling.inert = true
          outside.push(sibling)
        }
      }
    }
    function exit(e: KeyboardEvent) {
      if (e.key === "Escape" && !e.defaultPrevented) expand(false)
    }
    window.addEventListener("keydown", exit)
    button.current?.focus({ preventScroll: true })
    return () => {
      window.removeEventListener("keydown", exit)
      outside.forEach((el) => (el.inert = false))
      button.current?.focus({ preventScroll: true })
    }
  }, [full])
  async function copy() {
    if (!displayed) {
      setPage("code")
      return
    }
    try {
      await navigator.clipboard.writeText(displayed)
      notice(source ? "Source copied" : "Usage copied · Install the component first")
    } catch {
      setPage("code")
      window.requestAnimationFrame(() => {
        const el = panel.current?.querySelector("pre code")
        if (el) {
          const range = document.createRange()
          range.selectNodeContents(el)
          const selection = window.getSelection()
          selection?.removeAllRanges()
          selection?.addRange(range)
          notice("Code selected. Use Ctrl+C or ⌘C.")
        }
      })
    }
  }
  async function share() {
    const url = new URL(item.path, location.origin)
    if (Effect)
      url.search = new URLSearchParams({
        color: settings.color.slice(1),
        speed: String(settings.speed),
        density: String(settings.density),
        paused: settings.paused ? "1" : "0",
      }).toString()
    if (live)
      for (const [key, value] of Object.entries(live)) {
        url.searchParams.set(key === "index" ? "city" : key, String(value))
      }
    if (lang === "jsx") url.searchParams.set("lang", "jsx")
    if (width) url.searchParams.set("width", String(width))
    try {
      await navigator.clipboard.writeText(url.href)
      notice("Link copied with your settings")
    } catch {
      window.prompt("Copy this link", url.href)
    }
  }
  return (
    <section
      id={item.id}
      ref={panel}
      className={
        "playground" + (full ? " full" : "") + (width && page === "preview" ? " framed" : "")
      }
      aria-label={item.label + " playground"}
      role={full ? "dialog" : undefined}
      aria-modal={full || undefined}
    >
      <div className="bar">
        <div className="barname">
          <Icon name={item.icon} size={26} />
          {select ? (
            <div className="example-picker">
              <span>{item.label}</span>
              <Icon name="chev" size={14} />
              <select
                aria-label="Featured component"
                value={item.id}
                onChange={(e) => select(e.target.value)}
              >
                {items
                  .filter((x) => x.group === "components")
                  .map((x) => (
                    <option value={x.id} key={x.id}>
                      {x.label}
                    </option>
                  ))}
              </select>
            </div>
          ) : (
            <h2>{item.label}</h2>
          )}
        </div>
        {page === "preview" && (
          <div className="devices" role="group" aria-label="Preview width">
            {devices.map((d) => (
              <button
                key={d.icon}
                aria-label={d.label}
                title={d.label + (d.width ? " · up to " + d.width + "px" : "")}
                aria-pressed={width === d.width}
                onClick={() => resize(d.width)}
              >
                <Icon name={d.icon} size={16} />
              </button>
            ))}
            <output aria-label="Preview width in pixels">{pixels ? pixels + "px" : ""}</output>
          </div>
        )}
        <div className="seg switch" role="group" aria-label="Display">
          <button
            aria-pressed={page === "preview"}
            onClick={() => {
              setPage("preview")
              if (isComponent) showSource(false)
            }}
          >
            Preview
          </button>
          <button ref={codeButton} aria-pressed={code} onClick={() => setPage("code")}>
            Code
          </button>
          {isComponent && (
            <button aria-pressed={page === "install"} onClick={() => setPage("install")}>
              Install
            </button>
          )}
        </div>
        <div className="baracts">
          <Save item={item} />
          <button
            className="ico"
            onClick={share}
            title="Copy link with settings"
            aria-label="Copy link with settings"
          >
            <svg
              width={17}
              height={17}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M10 13a5 5 0 0 0 7 0l4-4a5 5 0 1 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 1 0 7 7l2-2" />
            </svg>
          </button>
          {page !== "install" && (
            <button
              data-action="copy"
              onClick={copy}
              disabled={!displayed}
              title={(source ? "Copy source" : "Copy usage") + " · " + lang.toUpperCase()}
              aria-label="Copy code"
            >
              <Icon name="copy" size={16} />
              <span>Copy code</span>
            </button>
          )}
          <button
            className="ico"
            ref={button}
            title={fullLabel}
            aria-label={fullLabel}
            onClick={() => expand(!full)}
          >
            <Icon name={full ? "close" : "expand"} size={17} />
          </button>
        </div>
      </div>
      <div className="stage">
        {page === "install" ? (
          <Installer item={item} openCode={openCode} language={language} />
        ) : !code ? (
          <div className="view">
            <div ref={frame} className="preview-surface" style={{ maxWidth: width || undefined }}>
              {Effect ? (
                <Effect className="activeCanvas" style={fill} {...settings} />
              ) : (
                <div className={"host " + item.group + " demo-" + item.id}>
                  <Example
                    key={live ? "live" : "initial"}
                    item={item}
                    state={live}
                    change={setLive}
                  />
                </div>
              )}
            </div>
            {Effect && (
              <SettingsPanel
                defaultColor={effectColors[item.id] ?? defaults.color}
                value={settings}
                change={change}
                reduced={reduced}
              />
            )}
          </div>
        ) : (
          <div className="source-pane">
            <div className="file-actions">
              {isComponent ? (
                <>
                  <button aria-pressed={!source} onClick={() => showSource(false)}>
                    Usage
                  </button>
                  <button aria-pressed={source} onClick={() => showSource(true)}>
                    Source
                  </button>
                  <span className="source-name">{(source ? item.id : "Example") + "." + lang}</span>
                </>
              ) : (
                <span>
                  {item.id}.{lang} · MIT
                </span>
              )}
              <LanguagePicker {...language} />
            </div>
            <Code
              key={(source ? "source" : "usage") + lang}
              text={
                displayed || (error ? "Source unavailable. Reload to retry." : "Loading source…")
              }
            />
          </div>
        )}
      </div>
    </section>
  )
}

export function Playground({ only, collection }: { only?: string; collection?: string }) {
  const [custom, setCustom] = useState<Record<string, Settings>>({})
  const [showcase, select] = useState("silk-field")
  useEffect(() => {
    const id = only || "silk-field"
    setCustom({ [id]: settingsFromUrl(window.location.search, effectColors[id]) })
  }, [only])
  if (collection === "blocks") return <PageBlocks />
  if (collection === "templates")
    return (
      <>
        <Canvas />
        <div className="free-label" id="free">
          <h2>Free templates</h2>
          <a href="/docs/license">MIT license</a>
        </div>
        <Gallery category="templates" />
      </>
    )
  if (collection)
    return collection === "components" ? <ComponentIndex /> : <Gallery category={collection} />
  const item = items.find((x) => x.id === (only || showcase))!
  const workspace = (
    <Workspace
      key={item.id}
      select={only ? undefined : select}
      item={item}
      settings={custom[item.id] ?? { ...defaults, color: effectColors[item.id] ?? defaults.color }}
      change={(next) => setCustom((old) => ({ ...old, [item.id]: next }))}
    />
  )
  if (only) return workspace
  return (
    <>
      <Masthead />
      <div className="screen" id="try">
        <Filmstrip selected={item} select={select} />
        {workspace}
        <div className="home-byline">
          <a href={item.path}>
            <Icon name="book" size={15} />
            {item.label} docs
          </a>
          <a href="#components">
            Explore the library <Icon name="chev" size={15} />
          </a>
        </div>
      </div>
      <HomeSections current={item} />
    </>
  )
}

function Masthead() {
  return (
    <section className="intro">
      <div className="wrap">
        <PosterLink />
        <h1>
          React components{" "}
          <span>
            with a pulse<b>.</b>
          </span>
        </h1>
        <p>Open-source components and blocks. Try them here, then copy the JSX or TSX.</p>
        <div className="mast-actions">
          <a className="btn primary" href="#components">
            Browse components <Icon name="arrow" size={16} />
          </a>
          <a className="btn" href="/docs">
            <Icon name="book" size={17} />
            Read docs
          </a>
        </div>
      </div>
    </section>
  )
}
