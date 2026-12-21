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
    position: "relative",
    WebkitBackfaceVisibility: "hidden",
    boxShadow: "0 14px 34px -10px #0006",
    transition: reduced ? "none" : "box-shadow 620ms ease-in-out",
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
        perspective: 1150,
        opacity: 1,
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
        style={{
          display: "grid",
          transformStyle: "preserve-3d",
          transform: flipped ? "rotateY(-180deg)" : "rotateY(0deg)",
          transition: reduced ? "none" : "transform 720ms cubic-bezier(.38,.06,.22,1)",
        }}
      >
        <span
          aria-hidden={flipped}
          style={{
            ...face,
            textShadow: "0 1px 5px #111",
            transform: "translateZ(.5px)",
            boxShadow: flipped ? "0 5px 12px -6px #0004" : face.boxShadow,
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
            transform: "rotateY(180deg) translateZ(.5px)",
            boxShadow: flipped ? face.boxShadow : "0 5px 12px -6px #0004",
          }}
        >
          {back}
        </span>
      </span>
    </button>
  )
}
