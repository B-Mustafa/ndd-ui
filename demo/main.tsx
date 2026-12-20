import { lazy, StrictMode, Suspense, useEffect, useState } from "react"
import { createRoot } from "react-dom/client"
import { SilkField } from "../registry/ui/silk-field"
import { GlowButton } from "../registry/ui/glow-button"
import { SectionMenu } from "../registry/ui/section-menu"
import "./style.css"

const Docs = lazy(() => import("./docs"))
const repo = "https://github.com/B-Mustafa/ndd-ui"
const items = [
  { label: "Silk Field", href: "#silk-field", description: "Animated canvas background" },
  { label: "Glow Button", href: "#glow-button", description: "Pointer interaction" },
  { label: "Section Menu", href: "#section-menu", description: "Keyboard navigation" },
]

function Demo() {
  const [hash, setHash] = useState(location.hash)
  const docs = hash.startsWith("#/docs")
  useEffect(() => {
    const onRoute = () => setHash(location.hash)
    window.addEventListener("hashchange", onRoute)
    return () => window.removeEventListener("hashchange", onRoute)
  }, [])
  useEffect(() => {
    if (docs || !hash) {
      window.scrollTo(0, 0)
      if (docs) document.querySelector<HTMLElement>(".docs-content")?.focus({ preventScroll: true })
    } else {
      const el = document.getElementById(hash.slice(1))
      el?.scrollIntoView()
      el?.focus({ preventScroll: true })
    }
  }, [docs, hash])
  const [color, setColor] = useState("#ff8618")
  const [paused, setPaused] = useState(false)
  const [density, setDensity] = useState(48)
  const [speed, setSpeed] = useState(0.8)
  const [count, setCount] = useState(0)
  return (
    <>
      <header>
        <a className="brand" href="#">
          <img src="/brand/ndd-ui-dark.svg" alt="NDD UI" width="114" height="19" />
        </a>
        <nav aria-label="Main">
          <SectionMenu label="Components" items={items} />
        </nav>
        <a href="#/docs/start" aria-current={docs ? "location" : undefined}>
          Docs
        </a>
        <a className="github" aria-label="GitHub" href={repo}>
          GitHub ↗
        </a>
      </header>
      {docs ? (
        <div className="docs-content" tabIndex={-1}>
          <Suspense fallback={<p role="status">Loading documentation…</p>}>
            <Docs page={hash.split("/")[2] || "start"} />
          </Suspense>
        </div>
      ) : (
        <main>
          <h1>
            React components
            <br />
            with a pulse<span>.</span>
          </h1>
          <p className="intro">Try a component, then take the source into your project.</p>
          <section id="silk-field" tabIndex={-1}>
            <div className="title">
              <h2>Silk Field</h2>
              <a href={repo + "/blob/main/registry/ui/silk-field.tsx"}>Source ↗</a>
            </div>
            <SilkField
              color={color}
              density={density}
              speed={speed}
              paused={paused}
              style={{ background: "#050505", height: "clamp(270px, 36vw, 480px)" }}
            />
            <div className="controls">
              <label>
                Color{" "}
                <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
              </label>
              <label>
                Density{" "}
                <input
                  type="range"
                  value={density}
                  min={8}
                  max={96}
                  onChange={(e) => setDensity(e.target.valueAsNumber)}
                />{" "}
                {density}
              </label>
              <label>
                Speed{" "}
                <input
                  type="range"
                  value={speed}
                  min={0}
                  max={3}
                  step={0.1}
                  onChange={(e) => setSpeed(e.target.valueAsNumber)}
                />{" "}
                {speed.toFixed(1)}
              </label>
              <button className="pause" onClick={() => setPaused(!paused)}>
                {paused ? "Play" : "Pause"}
              </button>
            </div>
            <p className="reduced">Your device prefers reduced motion. The field stays still.</p>
          </section>
          <div className="pair">
            <section id="glow-button" tabIndex={-1}>
              <div className="title">
                <h2>Glow Button</h2>
                <a href={repo + "/blob/main/registry/ui/glow-button.tsx"}>Source ↗</a>
              </div>
              <div className="sample">
                <GlowButton glowColor={color} onClick={() => setCount((c) => c + 1)}>
                  {count ? `Clicked ${count}×` : "Try me"}
                </GlowButton>
              </div>
            </section>
            <section id="section-menu" tabIndex={-1}>
              <div className="title">
                <h2>Section Menu</h2>
                <a href={repo + "/blob/main/registry/ui/section-menu.tsx"}>Source ↗</a>
              </div>
              <div className="sample">
                <SectionMenu label="Jump to" items={items} />
              </div>
            </section>
          </div>
        </main>
      )}
      <footer>
        <span>Made by NDD Studio</span>
        <nav className="legal" aria-label="Project links">
          <a href="#/docs/license">MIT license</a>
          <a href="#/docs/terms">Terms</a>
          <a href="#/docs/privacy">Privacy</a>
          <a href="#/docs/cookies">Cookies</a>
          <a href="#/docs/security">Security</a>
        </nav>
      </footer>
    </>
  )
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
)
