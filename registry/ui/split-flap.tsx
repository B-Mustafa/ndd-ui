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
import { useLayoutEffect, useRef, type CSSProperties } from "react"

export interface SplitFlapProps {
  text: string
  /** Reserve empty cells on the right for changing labels. */
  minCells?: number
  duration?: number
  stagger?: number
  reducedMotion?: boolean
  announce?: boolean
  className?: string
  style?: CSSProperties
}

function Cell({
  letter,
  delay,
  duration,
  stop,
}: {
  letter: string
  delay: number
  duration: number
  stop: boolean
}) {
  const flap = useRef<HTMLSpanElement>(null)
  const last = useRef(letter)
  useLayoutEffect(() => {
    const node = flap.current!
    const previous = last.current
    last.current = letter
    if (stop || !duration || previous === letter || !node.animate) return
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (media.matches) return
    const [top, lower, bottom, cover] = Array.from(node.children) as HTMLElement[]
    // Keep the former lower half behind the swinging leaf until it lands.
    lower.firstElementChild!.textContent = previous
    const base = lower.animate([{ visibility: "visible" }, { visibility: "visible" }], {
      duration: duration + delay,
    })
    cover.firstElementChild!.textContent = previous
    const old = cover.animate(
      [
        { transform: "rotateX(0deg)", filter: "brightness(1)", visibility: "visible" },
        { transform: "rotateX(-90deg)", filter: "brightness(.54)", visibility: "visible" },
      ],
      { duration: duration / 2, delay, easing: "cubic-bezier(.42,0,.76,.56)", fill: "backwards" },
    )
    const next = bottom.animate(
      [
        { transform: "rotateX(90deg)", filter: "brightness(.66)" },
        { transform: "rotateX(0deg)", filter: "brightness(1)" },
      ],
      {
        duration: duration / 2,
        delay: delay + duration / 2,
        easing: "cubic-bezier(.24,.44,.36,1)",
        fill: "backwards",
      },
    )
    const shadow = top.animate([{ filter: "brightness(.5)" }, { filter: "brightness(1)" }], {
      duration,
      delay,
    })
    const cancel = () => {
      base.cancel()
      old.cancel()
      next.cancel()
      shadow.cancel()
    }
    media.addEventListener("change", cancel)
    return () => {
      cancel()
      media.removeEventListener("change", cancel)
    }
  }, [letter, duration, delay, stop])

  function half(lower: boolean, outgoing = false) {
    return (
      <span
        style={{
          position: "absolute",
          insetInline: 0,
          top: lower ? "50%" : 0,
          height: "50%",
          overflow: "hidden",
          transformOrigin: lower ? "center top" : "center bottom",
          background: lower
            ? "linear-gradient(#ffffff0c,#ffffff03),var(--flap-surface,#282a2c)"
            : "linear-gradient(#ffffff0a,#0002),var(--flap-surface,#252729)",
          backfaceVisibility: "hidden",
          visibility: outgoing ? "hidden" : undefined,
        }}
      >
        <span
          style={{
            display: "grid",
            placeItems: "center",
            height: "200%",
            transform: lower ? "translateY(-50%)" : undefined,
          }}
        >
          {outgoing ? null : letter}
        </span>
      </span>
    )
  }
  return (
    <span
      style={{
        display: "block",
        position: "relative",
        width: ".81em",
        height: "1.23em",
        perspective: "4em",
        overflow: "hidden",
        borderRadius: ".07em",
        boxShadow: "0 1px 0 #fff2,0 -1px 1px #000b",
      }}
      ref={flap}
    >
      {half(false)}
      {half(true, true)}
      {half(true)}
      {half(false, true)}
      <span
        style={{
          position: "absolute",
          inset: "50% 0 auto",
          height: "max(1px,.026em)",
          transform: "translateY(-50%) translateZ(.01em)",
          background: "#08090a",
          boxShadow: "0 1px 0 #fff1",
        }}
      />
    </span>
  )
}

export function SplitFlap({
  text,
  minCells = 0,
  duration = 520,
  stagger = 40,
  reducedMotion = false,
  announce = false,
  className,
  style,
}: SplitFlapProps) {
  const chars =
    typeof Intl.Segmenter === "function"
      ? Array.from(
          new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text),
          (x) => x.segment,
        )
      : Array.from(text)
  const count = Math.max(
    chars.length,
    Number.isFinite(minCells) ? Math.min(100, Math.floor(minCells)) : 0,
  )
  const time = Number.isFinite(duration) ? Math.max(0, Math.min(2000, duration)) : 520
  const step = Number.isFinite(stagger) ? Math.max(0, Math.min(250, stagger)) : 40
  return (
    <span
      className={className}
      style={{
        display: "inline-flex",
        position: "relative",
        color: "var(--ndd-accent,#ffbe37)",
        font: "bold 2.5rem/1 ui-monospace,monospace",
        ...style,
      }}
    >
      <span
        aria-live={announce ? "polite" : "off"}
        aria-atomic="true"
        style={{
          position: "absolute",
          clipPath: "inset(50%)",
          width: 1,
          height: 1,
          overflow: "hidden",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </span>
      <span aria-hidden="true" style={{ display: "flex", gap: ".05em", letterSpacing: "normal" }}>
        {Array.from({ length: count }, (_, i) => (
          <Cell
            key={i}
            letter={chars[i] ?? " "}
            delay={Math.min(i * step, 600)}
            duration={time}
            stop={reducedMotion}
          />
        ))}
      </span>
    </span>
  )
}
