import { useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import { items } from "./catalog"
import { Icon } from "./icons"
import { InlinePreview } from "./preview"
import { LanguagePicker, useLanguage } from "./language"

// Only public card data and watermarked poster files belong here.
export const posters = [
  {
    id: "mare",
    name: "Maré",
    role: "Coastal stays",
    palette: ["#275caa", "#e3def7", "#ffb494"],
    alt: "A villa over a pool, followed by a coastal stay guide and a property index.",
  },
  {
    id: "firth",
    name: "Firth",
    role: "Links golf club",
    palette: ["#082b35", "#f9f5ee", "#ccff45"],
    alt: "A cliffside golf course and illustrated guide to three holes on the course.",
  },
  {
    id: "take",
    name: "Take/One",
    role: "Film studio",
    palette: ["#1c1b1d", "#fafafa", "#ffbf20"],
    alt: "A dancer in a shaft of golden light, followed by a film index and studio credits.",
  },
]
const templates = items.filter((item) => item.group === "templates")
export function Canvas({ home = false }: { home?: boolean }) {
  const [selected, pick] = useState(templates[0])
  const language = useLanguage()
  return (
    <>
      {home && (
        <div className="templates-heading">
          <h2 className="home-title">Page templates</h2>
          <a className="home-link" href="/templates">
            All templates <Icon name="arrow" size={16} />
          </a>
        </div>
      )}
      <section
        className="template-live"
        aria-label="Live template canvas"
        id={home ? undefined : "free"}
      >
        <div className="live-tools">
          <div className="template-tabs" role="group" aria-label="Choose a template">
            {templates.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected === item}
                onClick={() => pick(item)}
              >
                <Icon name={item.icon} size={16} />
                {item.label}
              </button>
            ))}
          </div>
          <LanguagePicker {...language} />
        </div>
        <InlinePreview key={selected.id} item={selected} lang={language.value} />
        <div className="live-caption">
          <span>
            <Icon name="mouse" size={16} /> Scroll inside the preview
          </span>
          <a href="/docs/license">MIT license</a>
        </div>
        {!home && (
          <div className="template-files">
            {templates.map((item) => (
              <a key={item.id} href={item.path}>
                <strong>
                  {item.label} <Icon name="arrow" size={15} />
                </strong>
                {item.desc}
              </a>
            ))}
          </div>
        )}
      </section>
      <PosterCanvas />
    </>
  )
}

function PosterCanvas() {
  const [index, pick] = useState(1)
  const [zoom, scale] = useState(100)
  const viewport = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; id: number; scroll: number } | null>(null)
  const item = posters[index]
  const scrollTarget = useRef<{ x: number; y: number } | null>(null)
  useLayoutEffect(() => {
    const target = scrollTarget.current
    if (target) viewport.current?.scrollTo?.(target.x, target.y)
    scrollTarget.current = null
  }, [zoom])
  function move(n: number) {
    scrollTarget.current = null
    pick((n + posters.length) % posters.length)
    scale(100)
    viewport.current?.scrollTo?.(0, 0)
  }
  function magnify(n: number) {
    const next = Math.max(75, Math.min(n, 200))
    const el = viewport.current
    if (zoom === next) return
    if (el) {
      const y = (el.scrollTop * next) / zoom
      const x = ((el.scrollLeft + el.clientWidth / 2) * next) / zoom - el.clientWidth / 2
      scrollTarget.current = { x, y }
    }
    scale(next)
  }
  return (
    <section aria-label="Pro design previews" className="canvas-group">
      <div className="canvas-rail">
        <div>
          <h2>Design previews</h2>
          <span className="pro">Pro</span>
        </div>
        <div className="magnify">
          <button aria-label="Zoom out" disabled={zoom <= 75} onClick={() => magnify(zoom - 25)}>
            −
          </button>
          <button title="Fit to canvas" aria-label="Reset zoom" onClick={() => magnify(100)}>
            {zoom}%
          </button>
          <button aria-label="Zoom in" disabled={zoom >= 200} onClick={() => magnify(zoom + 25)}>
            +
          </button>
        </div>
        <div className="arrows">
          <button aria-label="Previous template" onClick={() => move(index - 1)}>
            <Icon name="chev" />
          </button>
          <button aria-label="Next template" onClick={() => move(index + 1)}>
            <Icon name="chev" />
          </button>
        </div>
      </div>
      <div className="proof-board">
        <div role="group" className="proof-choices" aria-label="Select a design">
          {posters.map((poster, i) => (
            <button
              type="button"
              key={poster.id}
              aria-pressed={i === index}
              onClick={() => move(i)}
            >
              <img loading="lazy" src={"/posters/" + poster.id + ".webp"} alt="" />
              <span>{poster.name}</span>
            </button>
          ))}
        </div>
        <div
          className="sheet"
          role="region"
          tabIndex={0}
          ref={viewport}
          aria-label={
            item.name +
            " image preview. Scroll vertically or use left and right arrows to change design."
          }
          style={{ "--zoom": zoom / 100 } as CSSProperties}
          onKeyDown={(e) => {
            if (e.altKey || e.metaKey || e.ctrlKey) return
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              if (zoom > 100) return
              e.preventDefault()
              move(index + (e.key === "ArrowRight" ? 1 : -1))
            }
            if (e.key === "+" || e.key === "=") magnify(zoom + 25)
            if (e.key === "-") magnify(zoom - 25)
          }}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0 || e.pointerType === "touch") return
            drag.current = {
              x: e.clientX,
              y: e.clientY,
              id: e.pointerId,
              scroll: e.currentTarget.scrollTop,
            }
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={(e) => {
            const d = drag.current
            if (!d || d.id !== e.pointerId) return
            e.currentTarget.scrollTop = d.scroll + d.y - e.clientY
            if (zoom > 100) e.currentTarget.scrollLeft -= e.movementX
          }}
          onPointerUp={(e) => {
            const d = drag.current
            if (!d || d.id !== e.pointerId) return
            const dx = e.clientX - d.x
            if (zoom <= 100 && Math.abs(dx) > Math.max(60, Math.abs(e.clientY - d.y)))
              move(index - Math.sign(dx))
            drag.current = null
          }}
          onLostPointerCapture={() => {
            drag.current = null
          }}
        >
          <div className="proof-page" key={item.id}>
            <img
              loading="lazy"
              width="1024"
              height="510"
              src={"/posters/" + item.id + ".webp"}
              alt={item.alt}
              draggable={false}
            />
            <img
              loading="lazy"
              width="1024"
              height="1024"
              src={"/posters/" + item.id + "-study.jpg"}
              alt=""
              draggable={false}
            />
          </div>
        </div>
      </div>
      <div className="canvas-info">
        <div className="picked" aria-live="polite">
          <strong>{item.name}</strong>
          <span>{item.role}</span>
          <div className="palette">
            {item.palette.map((c) => (
              <i key={c} title={c} style={{ background: c }} />
            ))}
          </div>
        </div>
        <span>Image preview only · Source unavailable</span>
      </div>
    </section>
  )
}
