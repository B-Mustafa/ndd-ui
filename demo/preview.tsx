import { useState, useEffect, useRef } from "react"
import type { Entry } from "./catalog"
import { Code } from "./code"
import { Icon } from "./icons"
import { type Language } from "./language"
import { Save, notice } from "./preferences"
import { Example } from "./showcase"

const raw = import.meta.glob<string>(
  [
    "../registry/ui/*.tsx",
    "./examples/order-desk.tsx",
    "./examples/print-index.tsx",
    "./examples/studio-footer.tsx",
    "./examples/alpine-footer.tsx",
    "./examples/session-planner.tsx",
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
    "./examples/order-desk.tsx",
    "./examples/print-index.tsx",
    "./examples/studio-footer.tsx",
    "./examples/alpine-footer.tsx",
    "./examples/session-planner.tsx",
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
export const devices = [
  { icon: "desktop", label: "Fit to preview", width: 0 },
  { icon: "tablet", label: "Tablet", width: 768 },
  { icon: "phone", label: "Phone", width: 390 },
] as const

export function loadFile(item: Entry, lang: Language) {
  const files = lang === "jsx" ? rawJsx : raw
  const path = (item.group === "components" ? "../registry/ui/" : "./examples/") + item.id + ".tsx"
  return files[path]()
}

// Start the clipboard request in the click handler even if the source is still loading.
export async function copyFile(item: Entry, lang: Language) {
  const source = loadFile(item, lang)
  if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
    await navigator.clipboard.write([
      new ClipboardItem({
        "text/plain": source.then((text) => new Blob([text], { type: "text/plain" })),
      }),
    ])
  } else {
    const text = await source
    await navigator.clipboard.writeText(text)
  }
  notice(item.label + " copied · " + lang.toUpperCase())
}

export function CopySource({
  item,
  lang,
  showCode,
  compact = false,
}: {
  item: Entry
  lang: Language
  showCode?: () => void
  compact?: boolean
}) {
  const [state, feedback] = useState<"ready" | "copying" | "done">("ready")
  useEffect(() => {
    if (state !== "done") return
    const timer = window.setTimeout(() => feedback("ready"), 1700)
    return () => window.clearTimeout(timer)
  }, [state])
  async function copy() {
    feedback("copying")
    try {
      await copyFile(item, lang)
      feedback("done")
    } catch {
      feedback("ready")
      showCode?.()
      notice(
        showCode
          ? "Select the source to copy it manually."
          : "Open Code to select the source manually.",
      )
    }
  }
  const label = "Copy " + item.label + " " + lang.toUpperCase()
  return (
    <button
      type="button"
      className={compact ? "ico quick-source" : "quick-source"}
      disabled={state === "copying"}
      aria-label={label}
      title={label}
      onClick={copy}
    >
      <Icon name={state === "done" ? "check" : "copy"} size={16} />
      {!compact && <span>{state === "done" ? "Copied" : "Copy"}</span>}
    </button>
  )
}

export function WidthPicker({ width, resize }: { width: number; resize: (width: number) => void }) {
  return (
    <div role="group" aria-label="Preview width" className="frame-width">
      {devices.map((d) => (
        <button
          type="button"
          key={d.width}
          aria-label={d.label}
          title={d.label + (d.width ? " · up to " + d.width + "px" : "")}
          aria-pressed={width === d.width}
          onClick={() => resize(d.width)}
        >
          <Icon name={d.icon} size={16} />
        </button>
      ))}
    </div>
  )
}

function FilePane({ item, lang }: { item: Entry; lang: Language }) {
  const [text, setText] = useState("")
  const [error, fail] = useState(false)
  useEffect(() => {
    let current = true
    loadFile(item, lang)
      .then((s) => {
        if (current) setText(s)
      })
      .catch(() => {
        if (current) fail(true)
      })
    return () => {
      current = false
    }
  }, [item, lang])
  return error ? (
    <p>
      Source unavailable. <a href={item.path + "?view=source&lang=" + lang}>Open the source page</a>
    </p>
  ) : (
    <Code text={text || "Loading source…"} />
  )
}

export function InlinePreview({
  item,
  lang,
  hidden = false,
}: {
  item: Entry
  lang: Language
  hidden?: boolean
}) {
  const [width, resize] = useState(0)
  const [showCode, toggle] = useState(false)
  const [run, restart] = useState(0)
  const frame = useRef<HTMLDivElement>(null)
  const template = item.group === "templates"
  const sourcePath = item.path + "?view=source&lang=" + lang
  return (
    <article
      className={"block-card" + (template ? " template-preview" : "")}
      aria-label={item.label}
      hidden={hidden}
    >
      <div className="block-bar">
        <a
          className="block-title"
          title={"Open " + item.label}
          href={item.path + (width ? "?width=" + width : "")}
        >
          {item.label}
          <Icon name="arrow" size={16} />
        </a>
        {showCode ? (
          <a href={sourcePath} className="frame-file">
            {item.id}.{lang}
          </a>
        ) : (
          <WidthPicker width={width} resize={resize} />
        )}
        <div className="frame-actions">
          {!showCode && (
            <button
              type="button"
              title="Restart preview"
              aria-label="Restart preview"
              onClick={() => {
                restart((n) => n + 1)
                if (frame.current) frame.current.scrollTop = 0
              }}
            >
              <Icon name="reset" size={16} />
            </button>
          )}
          <Save item={item} />
          <button
            type="button"
            className="switch-source"
            aria-pressed={showCode}
            aria-label={showCode ? "Return to preview" : "View " + item.label + " source"}
            onClick={() => toggle(!showCode)}
          >
            <Icon name={showCode ? "desktop" : "code"} size={17} />
            <span>{showCode ? "Preview" : "Code"}</span>
          </button>
          <CopySource key={lang} item={item} lang={lang} showCode={() => toggle(true)} />
        </div>
      </div>
      <div className="live-mat" hidden={showCode}>
        <div
          className="live-window"
          role="region"
          tabIndex={0}
          aria-label={item.label + " preview"}
          ref={frame}
          style={{ maxWidth: width || undefined }}
        >
          <Example key={run} item={item} />
        </div>
      </div>
      {showCode && (
        <div className="inline-code">
          <FilePane item={item} key={lang} lang={lang} />
        </div>
      )}
    </article>
  )
}
