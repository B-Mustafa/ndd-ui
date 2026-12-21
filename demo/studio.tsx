import { useEffect, useState, type CSSProperties } from "react"
import { PrintShop } from "./print-shop"
import { items } from "./catalog"
import { effects, Example } from "./showcase"
import { Icon } from "./icons"
import { notice } from "./preferences"
import {
  initial,
  variables,
  stylesheet,
  themeQuery,
  parseTheme,
  papers,
  type Design,
} from "./theme"

const swatches = ["#ff7518", "#e73a3a", "#da5589", "#916dff", "#2b62ef", "#139475", "#dde94a"]
const choices = items.filter((i) => i.group === "components")
function Stage({ sample, design }: { sample: string; design: Design }) {
  const entry = choices.find((i) => i.id === sample)
  const Effect = effects[sample]
  const [stopped, stop] = useState(false)
  if (!entry) return <PrintShop design={design} />
  if (Effect)
    return (
      <div className="themed-art">
        <Effect
          color={design.accent}
          paused={stopped}
          style={{ width: "100%", height: "100%", aspectRatio: "auto" }}
        />
        <button
          className="pause"
          aria-label={stopped ? "Play motion" : "Pause motion"}
          onClick={() => stop(!stopped)}
        >
          <Icon name={stopped ? "play" : "pause"} size={17} />
        </button>
      </div>
    )
  return (
    <div className="themed-sample">
      <Example item={entry} />
    </div>
  )
}

export function ThemeStudio() {
  const [design, edit] = useState(initial)
  const [hex, write] = useState(initial.accent)
  const [sample, setSample] = useState("shop")
  const [code, showCode] = useState(false)
  const [loaded, ready] = useState(false)
  const [url, saveUrl] = useState("")
  const css = stylesheet(design)
  useEffect(() => {
    const d = parseTheme(location.search)
    const id = new URLSearchParams(location.search).get("sample")
    edit(d)
    write(d.accent)
    if (id && choices.some((x) => x.id === id)) setSample(id)
    ready(true)
  }, [])
  useEffect(() => {
    if (!loaded) return
    const search =
      JSON.stringify(initial) === JSON.stringify(design) && sample === "shop"
        ? ""
        : "?" + themeQuery(design, sample)
    window.history.replaceState(null, "", location.pathname + search)
    saveUrl("")
  }, [design, sample, loaded])
  const accent = (value: string) => {
    write(value)
    const v = value.trim().replace(/^#/, "").toLowerCase()
    if (/^[a-f\d]{6}$/.test(v)) edit({ ...design, accent: "#" + v })
  }
  const invalid = !/^#?[a-f\d]{6}$/i.test(hex)
  async function copy(link: boolean) {
    const text = link ? location.href : css
    try {
      await navigator.clipboard.writeText(text)
      notice(link ? "Theme link copied" : "CSS copied")
    } catch {
      if (link) saveUrl(text)
      else showCode(true)
      notice(link ? "Select the link to copy it." : "Select the CSS to copy it.")
    }
  }
  return (
    <>
      <div className="studio-heading">
        <h1>
          Theme Studio<span>.</span>
        </h1>
        <div>
          <button className="btn" onClick={() => copy(true)}>
            <Icon name="link" />
            Copy link
          </button>
          <button className="btn primary" onClick={() => copy(false)}>
            <Icon name="copy" size={16} />
            Copy CSS
          </button>
        </div>
      </div>
      {url && (
        <input
          className="studio-share"
          onFocus={(e) => e.currentTarget.select()}
          readOnly
          aria-label="Theme URL"
          value={url}
        />
      )}
      <div className="workbench">
        <section className="theme-panel" aria-label="Theme controls">
          <div className="theme-bar">
            <h2>Appearance</h2>
            <button
              title="Reset theme"
              aria-label="Reset theme"
              className="ico"
              onClick={() => {
                edit(initial)
                write(initial.accent)
                notice("Theme reset")
              }}
            >
              <Icon name="reset" size={16} />
            </button>
          </div>
          <div className="theme-fields">
            <div className="theme-field">
              <div className="accent-title">
                <label htmlFor="hex">Accent</label>
                <div>
                  <input
                    aria-label="Pick accent color"
                    type="color"
                    value={design.accent}
                    onChange={(e) => accent(e.target.value)}
                  />
                  <input
                    id="hex"
                    value={hex}
                    maxLength={7}
                    onFocus={(e) => e.currentTarget.select()}
                    aria-invalid={invalid}
                    onChange={(e) => accent(e.target.value)}
                    onBlur={() => write(design.accent)}
                    spellCheck={false}
                  />
                </div>
              </div>
              {invalid && <small role="status">Enter six hex digits.</small>}
              <div className="pigments">
                {swatches.map((s) => (
                  <button
                    key={s}
                    title={s}
                    style={{ background: s }}
                    aria-label={"Accent " + s}
                    aria-pressed={design.accent === s}
                    onClick={() => accent(s)}
                  />
                ))}
              </div>
            </div>
            <div className="theme-field">
              <span>Surface</span>
              <div className="paper-switch" role="group" aria-label="Surface">
                {(Object.keys(papers) as Design["paper"][]).map((key) => (
                  <button
                    key={key}
                    aria-pressed={key === design.paper}
                    onClick={() => edit({ ...design, paper: key })}
                  >
                    <i style={{ background: papers[key][0] }} />
                    {key}
                  </button>
                ))}
              </div>
            </div>
            <label className="theme-field">
              Typeface
              <select
                value={design.font}
                onChange={(e) => edit({ ...design, font: e.target.value as Design["font"] })}
              >
                <option value="sans">Inter</option>
                <option value="serif">Georgia</option>
                <option value="humanist">Trebuchet MS</option>
                <option value="mono">System mono</option>
              </select>
            </label>
            {(["radius", "space"] as const).map((key) => (
              <div className="theme-field" key={key}>
                <div className="range-label">
                  <label htmlFor={"theme-" + key}>
                    {key === "radius" ? "Corner radius" : "Spacing"}
                  </label>
                  <span>{design[key]}px</span>
                </div>
                <input
                  id={"theme-" + key}
                  type="range"
                  min={key === "radius" ? 0 : 6}
                  max={key === "radius" ? 24 : 18}
                  value={design[key]}
                  onChange={(e) => edit({ ...design, [key]: e.currentTarget.valueAsNumber })}
                />
              </div>
            ))}
            <a
              className="theme-download"
              href={"data:text/css;charset=utf-8," + encodeURIComponent(css)}
              download="ndd-theme.css"
            >
              <Icon name="download" size={16} />
              Download CSS
            </a>
          </div>
        </section>
        <section className="theme-screen" aria-label="Theme preview">
          <div className="theme-bar">
            <select
              value={sample}
              aria-label="Preview example"
              onChange={(e) => {
                setSample(e.target.value)
                showCode(false)
              }}
            >
              <option value="shop">Print shop</option>
              <optgroup label="Components">
                {choices.map((i) => (
                  <option value={i.id} key={i.id}>
                    {i.label}
                  </option>
                ))}
              </optgroup>
            </select>
            <div className="seg" role="group" aria-label="Theme view">
              <button aria-pressed={!code} onClick={() => showCode(false)}>
                Preview
              </button>
              <button aria-pressed={code} onClick={() => showCode(true)}>
                CSS
              </button>
            </div>
          </div>
          {code ? (
            <pre className="theme-code" tabIndex={0}>
              <code>{css}</code>
            </pre>
          ) : (
            <div className="theme-canvas" style={variables(design) as CSSProperties}>
              <Stage key={sample} design={design} sample={sample} />
            </div>
          )}
        </section>
      </div>
      <div className="studio-notes">
        <p>
          Add the CSS to your global stylesheet and wrap the preview area in{" "}
          <code>className="ndd-theme"</code>. For canvas effects, use{" "}
          <code>color="var(--ndd-accent)"</code>. Install your chosen font or use its system
          fallback.
        </p>
        <a href={sample === "shop" ? "/components" : "/components/" + sample}>
          {sample === "shop" ? "Browse components" : "Open component"} ↗
        </a>
      </div>
    </>
  )
}
