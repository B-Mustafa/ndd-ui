import { useState, type CSSProperties } from "react"
import { InlinePreview, CopySource } from "./preview"
import { Canvas } from "./canvas"
import { type Entry, items, componentSections } from "./catalog"
import { Icon } from "./icons"
import { methods, ManualInstall } from "./installer"
import { LanguagePicker, useLanguage } from "./language"
import { Save, notice } from "./preferences"
import { effects, Example } from "./showcase"
import { PrintShop } from "./print-shop"
import { variables, themeQuery, type Design } from "./theme"

const byId = (id: string) => items.find((item) => item.id === id)!
const featured = [
  "motion-tabs",
  "section-menu",
  "delete-button",
  "multi-select",
  "compare-slider",
  "stepper",
]
const picks = [
  "data-table",
  "file-dropzone",
  "multi-select",
  "delete-button",
  "type-tide",
  "silk-field",
  "hyperbeam",
]
export const effectColors: Record<string, string> = {
  "rotor-field": "#ff6614",
  hyperbeam: "#627aff",
  "melt-gradient": "#ff5077",
  eclipse: "#ff7838",
  "polar-veil": "#45edb5",
  keyscape: "#7b74ff",
  "ripple-glass": "#ee5894",
  "silk-field": "#ff8618",
  "contour-knot": "#c2a4ff",
  "dot-terrain": "#6af8c6",
  "prism-fold": "#5083ff",
  orbit: "#f9bf68",
  "light-trails": "#ff684f",
}
const fill = { width: "100%", height: "100%", aspectRatio: "auto" }
const components = items.filter((i) => i.group === "components")
const collections = {
  Featured: featured.map(byId),
  Buttons: componentSections.Buttons,
  Interface: componentSections.Interface,
  "Type & motion": componentSections["Type & motion"],
  Backgrounds: componentSections.Backgrounds,
}

function Miniature({ id }: { id: string }) {
  const Effect = effects[id]
  if (Effect) return <Effect paused color={effectColors[id]} style={fill} density={26} />
  if (id === "file-dropzone" || id === "multi-select" || id === "data-table")
    return (
      <span className={"micro-form micro-" + id}>
        <Icon name={byId(id).icon} size={19} />
      </span>
    )
  if (id === "type-tide")
    return (
      <span className="micro-type">
        <b>A</b>a
      </span>
    )
  if (id === "delete-button")
    return (
      <span className="micro-delete">
        <Icon name="shred" size={18} />
      </span>
    )
  return <span className="micro-disc" />
}

export function Filmstrip({ selected, select }: { selected: Entry; select: (id: string) => void }) {
  const options = picks.includes(selected.id) ? picks : [...picks.slice(0, -1), selected.id]
  return (
    <div className="filmstrip" role="group" aria-label="Try a component">
      {options.map((id) => (
        <button key={id} aria-pressed={id === selected.id} onClick={() => select(id)}>
          <span aria-hidden="true" className="home-thumb">
            {picks.includes(id) ? <Miniature id={id} /> : <Icon name={byId(id).icon} />}
          </span>
          {byId(id).label}
        </button>
      ))}
    </div>
  )
}

/** The two lead studies have their own artwork outside the copyable components. */
function Sleeve() {
  return (
    <span aria-hidden="true" className="record-sleeve">
      <svg viewBox="0 0 300 300" fill="#20201b">
        <rect width="300" height="300" rx="4" fill="#f2ead8" />
        <g fontFamily="Inter, sans-serif">
          <text x="13" y="30" fontSize="16" fontWeight="720" letterSpacing="-1">
            Stereo
          </text>
          <path d="M15 41h270M15 255h270" stroke="currentColor" strokeWidth="2" />
          <text x="281" y="29" fontSize="11" fontWeight="590" textAnchor="end" letterSpacing="1.5">
            SIDE A
          </text>
          <path d="M15 265h56m-56 4h45m-45 4h46m-46 4h37" stroke="currentColor" strokeWidth="2" />
        </g>
        <g fill="none" stroke="#262620" strokeWidth="3">
          {Array.from({ length: 18 }, (_, i) => (
            <ellipse key={i} cx="150" cy="148" rx={132 - i * 3} ry={97 - i * 4} />
          ))}
        </g>
        <circle cx="254" cy="269" r="8" />
        <circle cx="275" cy="269" r="8" />
      </svg>
    </span>
  )
}

function TideLines() {
  return (
    <svg
      className="tide-lines"
      viewBox="0 0 800 440"
      aria-hidden="true"
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.85"
    >
      {Array.from({ length: 34 }, (_, i) => (
        <path
          key={i}
          d={`M -5 ${210 + 5 * i} C 115 ${172 + 9 * i}, 125 ${430 + i * 3}, 331 ${394 + i * 2} S 654 ${384 - 10 * i}, 805 ${228 - 5 * i}`}
        />
      ))}
    </svg>
  )
}

function Sample({ item, lang }: { item: Entry; lang: "jsx" | "tsx" }) {
  const [paused, pause] = useState(false)
  const Effect = effects[item.id]
  const color = effectColors[item.id]
  const url = item.path + (color ? "?color=" + color.slice(1) : "")
  return (
    <article className={"sample piece-" + item.id}>
      <div className={"sample-body sample-" + item.id}>
        {item.id === "vinyl-dial" && <Sleeve />}
        {item.id === "type-tide" && <TideLines />}
        {Effect ? (
          <>
            <Effect color={color} style={fill} paused={paused} />
            <button
              className="sample-toggle"
              aria-label={(paused ? "Play " : "Pause ") + item.label}
              onClick={() => pause(!paused)}
            >
              <Icon name={paused ? "play" : "pause"} size={16} />
            </button>
          </>
        ) : (
          <Example item={item} />
        )}
      </div>
      <div className="sample-caption">
        <a href={url}>
          {item.label}
          <Icon name="arrow" size={16} />
        </a>
        <a
          className="ico"
          href={url + (color ? "&" : "?") + "view=source"}
          aria-label={"View " + item.label + " source"}
          title="View source"
        >
          <Icon name="code" size={17} />
        </a>
        <CopySource compact key={lang} lang={lang} item={item} />
        <Save item={item} />
      </div>
    </article>
  )
}

function Studies({
  category,
  entries = collections[category],
}: {
  category: keyof typeof collections
  entries?: Entry[]
}) {
  const language = useLanguage()
  return (
    <div className="sample-grid" data-set={category}>
      {entries.map((item) => (
        <Sample key={item.id} item={item} lang={language.value} />
      ))}
    </div>
  )
}

export function ComponentIndex() {
  const [query, search] = useState("")
  const [plain, toggle] = useState(true)
  const language = useLanguage()
  const words = query.toLowerCase().trim().split(/\s+/)
  const groups = (Object.keys(componentSections) as Array<keyof typeof componentSections>).map(
    (group) => ({
      group,
      entries: componentSections[group].filter((item) => {
        const text = [item.label, item.id, item.desc, item.tags, group].join(" ").toLowerCase()
        return words.every((word) => text.includes(word))
      }),
    }),
  )
  const total = groups.reduce((sum, g) => sum + g.entries.length, 0)
  return (
    <div className="component-index" data-plain={plain}>
      <div className="index-tools">
        <label className="index-search">
          <Icon name="search" size={17} />
          <input
            type="search"
            aria-label="Filter components"
            placeholder="Filter by name or use…"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <output aria-live="polite">
            {total}/{components.length}
          </output>
        </label>
        <button
          className="backdrops"
          title="Show decorative backgrounds on button previews"
          aria-pressed={!plain}
          onClick={() => toggle(!plain)}
        >
          <Icon name="layers" size={16} /> Backdrops
        </button>
        <LanguagePicker {...language} />
      </div>
      {total === 0 && (
        <p className="no-results">
          No components match. <button onClick={() => search("")}>Clear filter</button>
        </p>
      )}
      {groups.map(
        ({ group, entries }) =>
          entries.length > 0 && (
            <section key={group} id={group === "Buttons" ? "buttons" : undefined}>
              <h2 className="home-title">{group}</h2>
              <Studies category={group} entries={entries} />
            </section>
          ),
      )}
    </div>
  )
}

function Shelf() {
  const [category, show] = useState<keyof typeof collections>("Featured")
  return (
    <section className="home-band wrap" id="components" aria-labelledby="collection-name">
      <div className="shelf-heading">
        <h2 id="collection-name" className="home-title">
          Components
        </h2>
        <a className="home-link" href="/components">
          View all {components.length}
          <Icon name="arrow" size={16} />
        </a>
        <div className="home-filter" role="group" aria-label="Filter components">
          {(Object.keys(collections) as Array<keyof typeof collections>).map((key) => (
            <button key={key} onClick={() => show(key)} aria-pressed={category === key}>
              {key}
            </button>
          ))}
        </div>
      </div>
      <Studies category={category} />
    </section>
  )
}

const blocks = [
  "order-desk",
  "pricing",
  "print-index",
  "studio-footer",
  "alpine-footer",
  "session-planner",
  "key-studio",
].map(byId)
function Blocks() {
  const language = useLanguage()
  const [selected, pick] = useState(blocks[0])
  return (
    <section id="blocks" className="home-band wrap home-split" aria-labelledby="blocks-name">
      <div className="split-words">
        <h2 className="home-title" id="blocks-name">
          Page blocks
        </h2>
        <p>Switch widths, try the controls and copy a complete section.</p>
        <LanguagePicker {...language} />
        <div className="block-list" role="group" aria-label="Choose a page block">
          {blocks.map((item) => (
            <button key={item.id} aria-pressed={selected === item} onClick={() => pick(item)}>
              <Icon name={item.icon} size={19} />
              {item.label}
              <Icon name="chev" size={16} />
            </button>
          ))}
        </div>
        <a className="home-link" href="/blocks">
          Browse all {items.filter((item) => item.group === "blocks").length} blocks{" "}
          <Icon name="arrow" size={16} />
        </a>
      </div>
      <div className={"block-demo block-" + selected.id}>
        <InlinePreview item={selected} key={selected.id} lang={language.value} />
      </div>
    </section>
  )
}
const presets: Record<string, Design> = {
  Folio: { accent: "#ed541e", paper: "Sand", font: "serif", radius: 3, space: 10 },
  Signal: { accent: "#c8fc58", paper: "Graphite", font: "mono", radius: 0, space: 9 },
  Cobalt: { accent: "#3157ee", paper: "Paper", font: "sans", radius: 20, space: 10 },
  Orchid: { accent: "#cfadff", paper: "Graphite", font: "humanist", radius: 13, space: 11 },
}

function Studio() {
  const [name, choose] = useState("Folio")
  const design = presets[name]
  return (
    <section
      className="home-band home-split home-studio wrap"
      id="themes"
      aria-labelledby="studio-name"
    >
      <div className="split-words">
        <h2 className="home-title" id="studio-name">
          Theme Studio
        </h2>
        <p>
          Give the same print shop four different looks. Take a preset into the editor and export
          the CSS variables.
        </p>
        <div className="preset-tray" role="group" aria-label="Shop theme">
          {Object.entries(presets).map(([title, preset]) => (
            <button key={title} onClick={() => choose(title)} aria-pressed={name === title}>
              <span aria-hidden="true" style={variables(preset) as CSSProperties}>
                Aa
              </span>
              {title}
            </button>
          ))}
        </div>
        <a className="home-link" href={"/themes?" + themeQuery(design, "shop")}>
          Open Theme Studio <Icon name="arrow" size={16} />
        </a>
      </div>
      <div className="theme-canvas" style={variables(design) as CSSProperties}>
        <PrintShop design={design} />
      </div>
    </section>
  )
}

function Setup({ current }: { current: Entry }) {
  const language = useLanguage()
  const [method, show] = useState(0)
  const [selection, select] = useState("")
  const chosen = selection || current.id
  const choices = methods(chosen, language.value)
  const option = choices[method]
  async function copy() {
    try {
      await navigator.clipboard.writeText(option.command)
      notice("Install command copied")
    } catch {
      const range = document.createRange()
      range.selectNodeContents(document.getElementById("add-command")!)
      const picker = window.getSelection()
      picker?.removeAllRanges()
      picker?.addRange(range)
      notice("Command selected. Use Ctrl+C or ⌘C.")
    }
  }
  return (
    <section
      className="home-band wrap home-split home-setup"
      id="install"
      aria-labelledby="install-name"
    >
      <div className="split-words">
        <h2 className="home-title" id="install-name">
          Add a component
        </h2>
        <p>
          Install just the file you need. Edit the source in your project, in TypeScript or
          JavaScript.
        </p>
        <a className="home-link" href="/docs">
          Read the quick start <Icon name="arrow" size={16} />
        </a>
      </div>
      <div className="home-terminal">
        <div className="terminal-pickers">
          <label>
            <Icon name={byId(chosen).icon} size={20} />
            {byId(chosen).label} <Icon name="chev" size={15} />
            <select
              value={chosen}
              onChange={(e) => select(e.target.value)}
              aria-label="Component to install"
            >
              {components.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.label}
                </option>
              ))}
            </select>
          </label>
          <LanguagePicker {...language} />
        </div>
        <div className="terminal-choices" role="group" aria-label="Choose installer">
          {choices.map((choice, i) => (
            <button key={choice.name} aria-pressed={method === i} onClick={() => show(i)}>
              {choice.name}
            </button>
          ))}
        </div>
        {option.command ? (
          <>
            {" "}
            <div className="terminal-code">
              <span aria-hidden="true">$</span>
              <code id="add-command">{option.command}</code>
              <button className="ico" aria-label="Copy install command" onClick={copy}>
                <Icon name="copy" />
              </button>
            </div>
            <p>{option.note}</p>
          </>
        ) : (
          <ManualInstall item={byId(chosen)} lang={language.value} />
        )}
      </div>
    </section>
  )
}
export function HomeSections({ current }: { current: Entry }) {
  return (
    <>
      <Shelf />
      <div className="home-band wrap" id="templates">
        <Canvas home />
      </div>
      <Blocks />
      <Studio />
      <Setup current={current} />
    </>
  )
}
