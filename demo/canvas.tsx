import { useState, useRef, type CSSProperties } from "react"
import { Icon } from "./icons"

// Only public card data and watermarked poster files belong here.
export const posters = [
  {
    id: "mare",
    name: "Maré",
    role: "Coastal stays",
    palette: ["#275caa", "#e3def7", "#ffb494"],
    alt: "An evening villa over a pool, with peach serif lettering.",
  },
  {
    id: "firth",
    name: "Firth",
    role: "Links golf club",
    palette: ["#082b35", "#f9f5ee", "#ccff45"],
    alt: "A cliffside golf course under a storm sky, with a lime flag.",
  },
  {
    id: "take",
    name: "Take/One",
    role: "Film studio",
    palette: ["#1c1b1d", "#fafafa", "#ffbf20"],
    alt: "A dancer in a shaft of golden light on a black stage.",
  },
]
function Lock() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      width={15}
      height={15}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
    >
      <rect x="4" y="8" width="12" height="10" rx="2.3" />
      <path d="M6.5 8V5a3.5 3.5 0 0 1 7 0v3" />
    </svg>
  )
}
export function PosterLink() {
  return (
    <a className="poster-link" href="#templates">
      <span aria-hidden="true">
        {posters.map((x) => (
          <img key={x.id} src={"/posters/" + x.id + ".webp"} alt="" />
        ))}
      </span>
      Explore the template canvas
    </a>
  )
}
export function Canvas({ home = false }: { home?: boolean }) {
  const [index, pick] = useState(1)
  const [zoom, scale] = useState(100)
  const [offset, shift] = useState(0)
  const [behavior, action] = useState("View full site")
  const gate = useRef<HTMLDialogElement>(null)
  const drag = useRef<{ start: number; delta: number; id: number; step: number } | null>(null)
  const ignore = useRef(false)
  const item = posters[index]
  const move = (n: number) => {
    pick(Math.max(0, Math.min(n, posters.length - 1)))
    shift(0)
  }
  const magnify = (z: number) => scale(Math.max(50, Math.min(150, z)))
  function lock(label: string) {
    action(label)
    gate.current?.showModal()
  }
  const end = (id: number, commit: boolean) => {
    if (drag.current?.id !== id) return
    const { delta: dx, step } = drag.current
    ignore.current = Math.abs(dx) > 5
    drag.current = null
    if (commit && Math.abs(dx) > Math.min(72, step * 0.18)) move(index + Math.sign(-dx))
    else shift(0)
  }
  return (
    <section aria-label="Pro template canvas" className="canvas-group">
      <div className="canvas-rail">
        <div>
          {home ? <h2>Website templates</h2> : <h2>Template canvas</h2>}
          <span className="pro">Pro</span>
        </div>
        <div className="magnify">
          <button aria-label="Zoom out" disabled={zoom <= 50} onClick={() => magnify(zoom - 25)}>
            −
          </button>
          <button title="Reset zoom" aria-label="Reset zoom" onClick={() => scale(100)}>
            {zoom}%
          </button>
          <button aria-label="Zoom in" disabled={zoom >= 150} onClick={() => magnify(zoom + 25)}>
            +
          </button>
        </div>
        <div className="arrows">
          <button aria-label="Previous template" disabled={!index} onClick={() => move(index - 1)}>
            <Icon name="chev" />
          </button>
          <button
            aria-label="Next template"
            disabled={index === posters.length - 1}
            onClick={() => move(index + 1)}
          >
            <Icon name="chev" />
          </button>
        </div>
      </div>
      <div
        tabIndex={0}
        role="group"
        aria-label="Drag sideways or use the left and right arrow keys"
        className="sheet"
        style={{ "--zoom": zoom / 100 } as CSSProperties}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault()
            move(index + (e.key === "ArrowRight" ? 1 : -1))
          } else if (e.key === "+" || e.key === "=") magnify(zoom + 25)
          else if (e.key === "-") magnify(zoom - 25)
        }}
        onPointerDown={(e) => {
          if (e.button !== 0 || drag.current) return
          ignore.current = false
          const slide = e.currentTarget.querySelector("button[aria-current]")!
          const step =
            slide.getBoundingClientRect().width + Math.min(34, e.currentTarget.clientWidth * 0.044)
          drag.current = { start: e.clientX, delta: 0, id: e.pointerId, step }
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d || d.id !== e.pointerId) return
          d.delta = e.clientX - d.start
          if (Math.abs(d.delta) > 5) {
            e.currentTarget.setPointerCapture(e.pointerId)
            shift(Math.max(-d.step, Math.min(d.step, d.delta)))
          }
        }}
        onPointerCancel={(e) => end(e.pointerId, false)}
        onLostPointerCapture={(e) => end(e.pointerId, false)}
        onPointerUp={(e) => end(e.pointerId, true)}
      >
        {posters.map((p, i) => (
          <button
            key={p.id}
            type="button"
            aria-label={i === index ? "View full " + p.name + " site" : "Select " + p.name}
            aria-current={i === index ? "true" : undefined}
            tabIndex={i === index ? 0 : -1}
            onClick={(e) => {
              if (e.detail && ignore.current) return
              if (index === i) lock("View full site")
              else move(i)
            }}
            style={{
              transform: `translate(calc(-50% + ${i - index} * (100% + var(--poster-gap)) + ${offset}px),-50%)`,
              transition: offset ? "none" : undefined,
            }}
          >
            <img draggable={false} src={"/posters/" + p.id + ".webp"} alt={p.alt} />
          </button>
        ))}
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
        <div className="gate-buttons">
          <button className="btn" onClick={() => lock("View full site")}>
            <Lock />
            View full site
          </button>
          <button className="btn primary" onClick={() => lock("Download source")}>
            <Icon name="download" size={16} />
            Download
          </button>
        </div>
      </div>
      <dialog
        ref={gate}
        className="access"
        aria-labelledby="gate-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) gate.current?.close()
        }}
      >
        <div>
          <img src={"/posters/" + item.id + ".webp"} alt={item.alt} />
          <button className="ico" aria-label="Close" onClick={() => gate.current?.close()}>
            <Icon name="close" />
          </button>
          <div>
            <span className="pro">
              <Lock /> NDD UI Pro
            </span>
            <h2 id="gate-title">
              {behavior === "View full site" ? "Explore " + item.name : "Download " + item.name}
            </h2>
            <p>
              Full previews and editable React files require a Pro license. Sales haven’t opened
              yet.
            </p>
            <button className="btn primary" onClick={() => gate.current?.close()}>
              Back to canvas
            </button>
            <a href={home ? "/templates#free" : "#free"} onClick={() => gate.current?.close()}>
              Browse free templates
            </a>
          </div>
        </div>
      </dialog>
    </section>
  )
}
