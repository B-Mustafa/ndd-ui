import { useState } from "react"
import { SilkField } from "../registry/ui/silk-field"
import { GlowButton } from "../registry/ui/glow-button"
import { SectionMenu } from "../registry/ui/section-menu"
import catalog from "../registry.json"

export const repo = "https://github.com/B-Mustafa/ndd-ui"
const links = catalog.items.map(({ name, title, description }) => ({
  label: title,
  href: "/components/" + name,
  description,
}))

export function Navigation({ path }: { path: string }) {
  return (
    <SectionMenu
      label="Components"
      currentHref={path}
      items={[{ label: "All components", href: "/components" }, ...links]}
    />
  )
}

const fieldStyle = { background: "#050505", height: "100%", aspectRatio: "auto" }
const colors = ["#ff7116", "#fff5df", "#8bc5ff", "#c1a5ff", "#91e2bb"]

function Field() {
  const [color, setColor] = useState(colors[0])
  const [paused, setPaused] = useState(false)
  const [density, setDensity] = useState(48)
  const [speed, setSpeed] = useState(0.8)
  const [copy, setCopy] = useState("Copy code")
  const [code, setCode] = useState(false)
  const snippet =
    'import { SilkField } from "@/components/ui/silk-field"\n\n' +
    "export function Background() {\n  return (\n    <SilkField\n" +
    '      color="' +
    color +
    '"\n      density={' +
    density +
    "}\n      speed={" +
    speed +
    "}" +
    (paused ? "\n      paused" : "") +
    "\n    />\n  )\n}"
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(snippet)
      setCopy("Copied")
    } catch {
      setCopy("Select code to copy")
    }
    window.setTimeout(() => setCopy("Copy code"), 1800)
  }
  function reset() {
    setColor(colors[0])
    setPaused(false)
    setDensity(48)
    setSpeed(0.8)
  }
  return (
    <section id="silk-field" className="showcase" aria-label="Silk Field playground">
      <div className="title">
        <h2>
          <svg width="30" height="16" aria-hidden="true" viewBox="0 0 30 16">
            <path d="M1 9Q8 0 15 8T29 7" stroke="#ff8618" fill="none" strokeWidth="2.2" />
          </svg>
          Silk Field
        </h2>
        <div className="switch" role="group" aria-label="Silk Field display">
          <button aria-pressed={!code} onClick={() => setCode(false)}>
            Preview
          </button>
          <button aria-pressed={code} onClick={() => setCode(true)}>
            Code
          </button>
        </div>
        <a href="/components/silk-field#install">
          Install <span aria-hidden="true">↗</span>
        </a>
      </div>
      <div className="workspace">
        <div className="stage">
          {code ? (
            <>
              <button className="copy" onClick={copyCode} aria-live="polite">
                {copy}
              </button>
              <pre tabIndex={0}>
                <code>{snippet}</code>
              </pre>
            </>
          ) : (
            <SilkField
              color={color}
              density={density}
              speed={speed}
              paused={paused}
              style={fieldStyle}
            />
          )}
        </div>
        <div className="controls">
          <div>
            <strong>Customize</strong>
            <button onClick={reset}>Reset</button>
          </div>
          <div className="palette" role="group" aria-label="Color">
            {colors.map((value, index) => (
              <button
                key={value}
                aria-label={["Orange", "Cream", "Blue", "Lilac", "Mint"][index]}
                aria-pressed={value === color}
                style={{ backgroundColor: value }}
                onClick={() => setColor(value)}
              />
            ))}
            <input
              aria-label="Custom color"
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
            />
          </div>
          <label>
            Speed <span>{speed.toFixed(1)}</span>
            <input
              type="range"
              min={0}
              max={3}
              step={0.1}
              value={speed}
              onChange={(e) => setSpeed(e.target.valueAsNumber)}
            />
          </label>
          <label>
            Density <span>{density}</span>
            <input
              type="range"
              min={8}
              max={96}
              value={density}
              onChange={(e) => setDensity(e.target.valueAsNumber)}
            />
          </label>
          <button className="pause" onClick={() => setPaused(!paused)}>
            {paused ? "Play animation" : "Pause animation"}
          </button>
          <p className="reduced">Reduced motion is on.</p>
        </div>
      </div>
    </section>
  )
}

function Example({ name }: { name: string }) {
  const [count, setCount] = useState(0)
  if (name === "glow-button") {
    return (
      <GlowButton onClick={() => setCount((c) => c + 1)}>
        {count ? "Clicked " + count + "×" : "Try me"}
      </GlowButton>
    )
  }
  if (name === "section-menu") return <SectionMenu label="Browse components" items={links} />
  throw new Error("Missing playground for " + name)
}

export function Playground({ only }: { only?: string }) {
  return (
    <>
      {(!only || only === "silk-field") && <Field />}
      {only !== "silk-field" && (
        <div className={only ? "single" : "pair"}>
          {catalog.items
            .filter((item) => item.name !== "silk-field" && (!only || only === item.name))
            .map(({ name, title }) => (
              <section key={name} id={name}>
                <div className="title">
                  <h2>{title}</h2>
                  <a href={"/components/" + name + "#install"}>Install ↗</a>
                </div>
                <div className="sample">
                  <Example name={name} />
                </div>
              </section>
            ))}
        </div>
      )}
    </>
  )
}
