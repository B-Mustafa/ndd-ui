"use client"

/*
MIT License

Copyright (c) 2026 NDD Studio

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
import { useEffect, useId, useRef, useState, type CSSProperties } from "react"

export interface SectionMenuProps {
  label: string
  items: readonly { label: string; href: string; description?: string }[]
  currentHref?: string
  align?: "start" | "end"
  className?: string
  style?: CSSProperties
}

/** A disclosure with native links. Tab still works like ordinary site navigation. */
export function SectionMenu({
  label,
  items,
  currentHref,
  align = "start",
  className,
  style,
}: SectionMenuProps) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const pendingFocus = useRef<"first" | "last" | null>(null)
  const expanded = open && items.length > 0

  useEffect(() => {
    if (!expanded) return
    const outside = (event: Event) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        setOpen(false)
      }
    }
    const fit = () => {
      const box = panel.current
      if (!box) return
      box.style.translate = "0"
      const bounds = box.getBoundingClientRect()
      const offset = Math.max(
        12 - bounds.left,
        Math.min(0, document.documentElement.clientWidth - 12 - bounds.right),
      )
      box.style.translate = `${offset}px 0`
    }
    fit()
    const anchors = panel.current?.querySelectorAll("a")
    if (pendingFocus.current && anchors?.length) {
      anchors[pendingFocus.current === "last" ? anchors.length - 1 : 0].focus()
      pendingFocus.current = null
    }
    window.addEventListener("resize", fit)
    document.addEventListener("pointerdown", outside)
    document.addEventListener("focusin", outside)
    return () => {
      window.removeEventListener("resize", fit)
      document.removeEventListener("pointerdown", outside)
      document.removeEventListener("focusin", outside)
    }
  }, [expanded, align])

  return (
    <div
      ref={root}
      className={className}
      style={{ position: "relative", display: "inline-block", ...style }}
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
        const key = event.key
        if (expanded && key === "Escape") {
          event.preventDefault()
          event.stopPropagation()
          setOpen(false)
          trigger.current?.focus()
          return
        }
        if (!expanded && items.length && (key === "ArrowDown" || key === "ArrowUp")) {
          event.preventDefault()
          pendingFocus.current = key === "ArrowDown" ? "first" : "last"
          setOpen(true)
          return
        }
        if (!expanded || !["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) return
        event.preventDefault()
        const links = Array.from(panel.current!.querySelectorAll("a"))
        const index = links.findIndex((link) => link === document.activeElement)
        const last = links.length - 1
        if (key === "Home") links[0].focus()
        if (key === "End") links[last].focus()
        if (key === "ArrowDown") links[index === last ? 0 : index + 1].focus()
        if (key === "ArrowUp") links[index <= 0 ? last : index - 1].focus()
      }}
    >
      <button
        type="button"
        ref={trigger}
        aria-controls={id}
        aria-expanded={expanded}
        disabled={!items.length}
        onClick={() => setOpen(!expanded)}
        style={{
          font: "inherit",
          color: "inherit",
          background: expanded ? "#8882" : "transparent",
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          cursor: "pointer",
          border: 0,
          borderRadius: "var(--ndd-radius,8px)",
          padding: "0 12px",
          minHeight: 44,
        }}
      >
        {label}
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          aria-hidden="true"
          style={{ transform: expanded ? "rotate(180deg)" : undefined }}
        >
          <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </button>
      <div
        id={id}
        ref={panel}
        hidden={!expanded}
        style={{
          position: "absolute",
          top: "calc(100% + 6px)",
          zIndex: 20,
          [align === "start" ? "insetInlineStart" : "insetInlineEnd"]: 0,
          width: "min(20rem, calc(100vw - 24px))",
          maxHeight: "65dvh",
          overflowY: "auto",
          boxSizing: "border-box",
          padding: 6,
          color: "var(--ndd-menu-fg, #fafafa)",
          background: "var(--ndd-menu-bg, #131315)",
          borderRadius: "var(--ndd-radius,14px)",
          border: "1px solid #8884",
          boxShadow: "0 16px 48px #0003",
        }}
      >
        {items.map(({ href, label: title, description }) => (
          <a
            key={href}
            href={href}
            aria-current={currentHref === href ? "page" : undefined}
            onClick={() => setOpen(false)}
            style={{
              display: "block",
              color: "inherit",
              textDecoration: "none",
              borderRadius: "var(--ndd-radius,9px)",
              padding: "var(--ndd-space,12px) 14px",
              lineHeight: 1.45,
              background: currentHref === href ? "#8883" : undefined,
            }}
          >
            {title}
            {description && (
              <small style={{ display: "block", opacity: 0.77, marginTop: 3 }}>{description}</small>
            )}
          </a>
        ))}
      </div>
    </div>
  )
}
