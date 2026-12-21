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
import { useState, useEffect, type CSSProperties, type ReactNode } from "react"
export interface FlipCardProps {
  /** Keep both faces non-interactive. The entire card is a native button. */
  front: ReactNode
  back: ReactNode
  label?: string
  className?: string
  style?: CSSProperties
  onFlip?: (flipped: boolean) => void
}
export function FlipCard({
  front,
  back,
  label = "Flip card",
  className,
  style,
  onFlip,
}: FlipCardProps) {
  const [flipped, setFlipped] = useState(false)
  const [reduced, setReduced] = useState(true)
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReduced(media.matches)
    sync()
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [])
  const face: CSSProperties = {
    gridArea: "1 / 1",
    display: "grid",
    alignContent: "space-between",
    padding: "calc(2 * var(--ndd-space, .7rem))",
    borderRadius: "var(--ndd-radius,18px)",
    backfaceVisibility: "hidden",
    transition: reduced ? "none" : "transform .55s cubic-bezier(.2,.6,.2,1)",
    overflowWrap: "anywhere",
  }
  return (
    <button
      type="button"
      className={className}
      aria-pressed={flipped}
      onClick={() => {
        setFlipped(!flipped)
        onFlip?.(!flipped)
      }}
      style={{
        display: "grid",
        background: "transparent",
        color: "white",
        font: "inherit",
        cursor: "pointer",
        textAlign: "left",
        border: 0,
        padding: 0,
        width: "min(100%, 320px)",
        aspectRatio: "1.6",
        perspective: 900,
        outlineOffset: 4,
        ...style,
      }}
    >
      <span
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          overflow: "hidden",
          clipPath: "inset(50%)",
        }}
      >
        {label}
      </span>
      <span
        aria-hidden={flipped}
        style={{
          ...face,
          textShadow: "0 1px 5px #111",
          transform: flipped ? "rotateY(-180deg)" : "rotateY(0)",
          background:
            "repeating-radial-gradient(at 10% 10%,#ffb90020,#fff1 2px,transparent 3px,transparent 6px),linear-gradient(120deg,#301d1b,var(--ndd-accent,#b63604) 65%,var(--ndd-accent,#e87328))",
        }}
      >
        {front}
      </span>
      <span
        aria-hidden={!flipped}
        style={{
          ...face,
          background: "#292929",
          transform: flipped ? "rotateY(0)" : "rotateY(180deg)",
        }}
      >
        {back}
      </span>
    </button>
  )
}
