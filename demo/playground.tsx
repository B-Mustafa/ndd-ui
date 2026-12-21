import { useEffect, useRef, useState } from "react"
import { useLanguage, LanguagePicker } from "./language"
import { ContourKnot } from "../registry/ui/contour-knot"
import StepperDemo from "./samples/stepper"
import { PrismFold } from "../registry/ui/prism-fold"
import CompareDemo from "./samples/compare-slider"
import TabsDemo from "./samples/motion-tabs"
import { Installer } from "./installer"
import { Code } from "./code"
import { SilkField } from "../registry/ui/silk-field"
import { DotTerrain } from "../registry/ui/dot-terrain"
import { Orbit } from "../registry/ui/orbit"
import { LightTrails } from "../registry/ui/light-trails"
import FlipCardDemo from "./samples/flip-card"
import GlowButtonDemo from "./samples/glow-button"
import SectionMenuDemo from "./samples/section-menu"
import Pricing from "./examples/pricing"
import Faq from "./examples/faq"
import Team from "./examples/team"
import Portfolio from "./examples/portfolio"
import Launch from "./examples/launch"
import { items, collections, type Entry } from "./catalog"
import { Icon } from "./icons"
import { Save, useSaved, notice } from "./preferences"

export const effects: Partial<Record<string, typeof SilkField>> = {
  "contour-knot": ContourKnot,
  "prism-fold": PrismFold,
  "silk-field": SilkField,
  "dot-terrain": DotTerrain,
  orbit: Orbit,
  "light-trails": LightTrails,
}
const examples: Partial<Record<string, () => React.JSX.Element>> = {
  stepper: StepperDemo,
  "glow-button": GlowButtonDemo,
  "flip-card": FlipCardDemo,
  "section-menu": SectionMenuDemo,
  "compare-slider": CompareDemo,
  "motion-tabs": TabsDemo,
  pricing: Pricing,
  faq: Faq,
  team: Team,
  portfolio: Portfolio,
  launch: Launch,
}
const raw = import.meta.glob<string>(["../registry/ui/*.tsx", "./examples/*.tsx"], {
  query: "?raw",
  import: "default",
})
const rawJsx = import.meta.glob<string>(["../registry/ui/*.tsx", "./examples/*.tsx"], {
  query: "?ndd-jsx",
  import: "default",
})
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

export function settingsFromUrl(query: string): Settings {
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
    color: /^[0-9a-f]{6}$/i.test(color) ? "#" + color : defaults.color,
    density: value("density", 8, 96, 1),
    speed: value("speed", 0, 3, 10),
    paused: params.get("paused") === "1",
  }
}

export function usage(item: Entry, settings: Settings) {
  const sample = samples["./samples/" + item.id + ".tsx"]
  if (sample) return sample.replace("../../registry/ui/", "@/components/ui/")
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

export function Example({ item }: { item: Entry }) {
  const Demo = examples[item.id]
  if (Demo) return <Demo />
  throw new Error("Missing preview for " + item.id)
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
          <Effect style={fill} density={32} paused={!hover} />
        ) : (
          <div className={"host " + item.group}>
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

function Gallery({ category }: { category: string }) {
  const saved = useSaved()
  const list =
    category === "saved"
      ? saved
          .slice()
          .reverse()
          .flatMap((id) => items.filter((x) => x.id === id))
      : category === "featured"
        ? ["prism-fold", "compare-slider", "motion-tabs"].map(
            (id) => items.find((i) => i.id === id)!,
          )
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
}: {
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
            onClick={() => change(defaults)}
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
  item,
  settings,
  change,
}: {
  item: Entry
  settings: Settings
  change: (v: Settings) => void
}) {
  const [page, setPage] = useState<"preview" | "code" | "install">("preview")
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
  useEffect(() => resize(previewWidth(location.search)), [])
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
  const displayed = source ? text : usage(item, settings)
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
          <h2>{item.label}</h2>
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
                <div className={"host " + item.group}>
                  <Example item={item} />
                </div>
              )}
            </div>
            {Effect && <SettingsPanel value={settings} change={change} reduced={reduced} />}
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
  const [settings, change] = useState(defaults)
  const [light, theme] = useState(false)
  useEffect(() => {
    change(settingsFromUrl(window.location.search))
    const sync = () => theme(document.documentElement.dataset.theme === "light")
    sync()
    window.addEventListener("ndd-theme", sync)
    return () => window.removeEventListener("ndd-theme", sync)
  }, [])
  if (collection)
    return (
      <>
        <nav className="filters" aria-label="Library sections">
          {[...collections, { id: "saved", icon: "bookmark" as const, label: "Saved" }].map((g) => (
            <a key={g.id} href={"/" + g.id} aria-current={collection === g.id ? "page" : undefined}>
              <Icon name={g.icon} size={16} />
              {g.label}
            </a>
          ))}
        </nav>
        <Gallery category={collection} />
      </>
    )
  const item = items.find((x) => x.id === (only || "silk-field"))!
  const workspace = <Workspace item={item} settings={settings} change={change} />
  if (only) return workspace
  return (
    <>
      <Masthead light={light} />
      <div className="screen">{workspace}</div>
      <section className="more wrap">
        <div className="rowTitle">
          <h2>Explore the library</h2>
          <a href="/components">
            All components <span>↗</span>
          </a>
        </div>
        <Gallery category="featured" />
      </section>
    </>
  )
}

function Masthead({ light }: { light: boolean }) {
  const [paused, pause] = useState(false)
  return (
    <section className="masthead wrap">
      <div className="mast-copy">
        <h1>
          React components
          <br />
          with a pulse<span>.</span>
        </h1>
        <p>
          Open-source components, blocks and templates. Tune the motion, then copy the JSX or TSX.
        </p>
        <div className="mast-actions">
          <a className="btn primary" href="/components">
            Browse components <Icon name="arrow" size={17} />
          </a>
          <a className="btn" href="/docs">
            <Icon name="book" size={18} />
            Read docs
          </a>
        </div>
      </div>
      <figure className="artwork">
        <ContourKnot
          style={fill}
          color={light ? "#dc4a04" : "#ff7916"}
          ink={light ? "#fdfdfd" : "#080808"}
          paused={paused}
          speed={0.62}
        />
        <figcaption>
          <a href="/components/contour-knot">
            Contour Knot <span aria-hidden="true">↗</span>
          </a>
          <button
            className="ico"
            aria-pressed={paused}
            aria-label={paused ? "Play Contour Knot" : "Pause Contour Knot"}
            onClick={() => pause(!paused)}
          >
            <Icon name={paused ? "play" : "pause"} size={16} />
          </button>
        </figcaption>
      </figure>
    </section>
  )
}
