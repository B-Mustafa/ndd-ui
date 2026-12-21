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
import { useEffect, useRef, type CSSProperties } from "react"

export interface DotTerrainProps {
  /** A CSS color, including a theme variable such as var(--accent). */
  color?: string
  /** Render 8 to 96 strands. */
  density?: number
  /** Motion multiplier from 0 to 3. Zero freezes the frame. */
  speed?: number
  paused?: boolean
  variant?: "full" | "edges"
  light?: boolean
  className?: string
  style?: CSSProperties
}

function clamp(value: number, fallback: number, min: number, max: number) {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback
}

export function DotTerrain({
  color = "#ff8618",
  density = 48,
  speed = 0.8,
  paused = false,
  variant = "full",
  light = false,
  className,
  style,
}: DotTerrainProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const phase = useRef(0)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const count = Math.round(clamp(density, 48, 8, 96))
    const rate = clamp(speed, 0.8, 0, 3)
    let visible = true
    let frame: number | null = null
    let last = 0
    let width = 0
    let height = 0

    const draw = () => {
      if (!width || !height) return
      const c = ctx,
        w = width,
        h = height,
        t = phase.current
      const { sin, cos, pow, min, max, PI } = Math,
        tau = 2 * PI
      const colorValue = getComputedStyle(canvas).color
      c.clearRect(0, 0, w, h)
      c.save()
      const hero = variant === "edges",
        cols = hero
          ? min(140, Math.max(40, Math.ceil(w / 25)))
          : min(360, Math.max(1, Math.floor(w / Math.max(4, 12 - count / 10))))
      const rows = hero ? 36 : min(55, Math.round(h / 10) + 10)
      for (let side = 0; side < (hero ? 2 : 1); side++) {
        c.save()
        if (side) {
          c.translate(w, 0)
          c.scale(-1, 1)
        }
        const span = hero ? w * 0.44 : w
        for (let j = 0; j < rows; j++) {
          const v = j / rows
          const tint = min(1, pow(1 - v, 2.5) * 1.45)
          const muted = light ? 75 : 185
          c.fillStyle =
            "color-mix(in srgb, " +
            colorValue +
            " " +
            tint * 100 +
            "%, rgb(" +
            muted +
            " " +
            muted +
            " " +
            muted +
            "))"
          c.beginPath()
          const amp = sin(t * 0.6 + v * 4) * 0.05
          for (let i = -3; i < cols + 3; i++) {
            const u = (i + sin(v * 6 + side) * 2 + 0.45 * sin(t * 0.5)) / cols,
              x = u * span
            const y = hero
              ? h *
                ((side ? 0.19 : 0.26) +
                  0.55 * v +
                  0.28 * u -
                  0.14 * cos(u * 5.35 + v * 3.8 - side * 1.1 + t * 0.38) +
                  0.068 * sin(u * 10 - v * 4.5 + t * 0.56 + side * 2) +
                  amp)
              : h *
                (0.12 +
                  0.7 * v +
                  0.15 * sin(u * 5.8 + v * 6 + t) +
                  0.12 * cos(u * 9 - v * 3 + t * 0.45))
            const fade = hero ? max(0, 1 - pow(max(0, u), 1.6)) : 1
            const sz =
              (hero ? min(1.26, w / 1000 + 0.23) : min(1.8, w / 520 + 0.45)) *
              fade *
              (0.28 + 0.85 * pow(1 - v, 1.4)) *
              (0.8 + 0.2 * cos(u * 20 + 5 * v - t)) *
              (0.95 + 0.05 * sin(j))
            if (sz < 0.14) continue
            c.moveTo(x + sz, y)
            c.arc(x, y, sz, 0, tau)
          }
          c.globalAlpha = (hero ? 0.96 : 1) * (0.12 + 0.88 * pow(1 - v, 0.85))
          c.fill()
        }
        c.globalAlpha = 1

        c.restore()
      }
      c.restore()
    }
    const tick = (now: number) => {
      if (now - last >= 32) {
        if (last) phase.current += Math.min(0.07, (now - last) / 1000) * rate
        last = now
        draw()
      }
      frame = requestAnimationFrame(tick)
    }

    const sync = () => {
      if (frame !== null) cancelAnimationFrame(frame)
      frame = null
      last = 0
      if (!visible || document.hidden || !width || !height) return
      draw()
      if (!paused && rate && !motion.matches) frame = requestAnimationFrame(tick)
    }

    const resize = () => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      const scale = Math.min(window.devicePixelRatio || 1, 2, 4096 / (Math.max(width, height) || 1))
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      sync()
    }

    const size = new ResizeObserver(resize)
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    size.observe(canvas)
    viewport.observe(canvas)
    motion.addEventListener("change", sync)
    document.addEventListener("visibilitychange", sync)
    resize()
    return () => {
      if (frame !== null) cancelAnimationFrame(frame)
      size.disconnect()
      viewport.disconnect()
      motion.removeEventListener("change", sync)
      document.removeEventListener("visibilitychange", sync)
    }
  }, [color, density, paused, speed, className, style, variant, light])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={className}
      style={{ display: "block", width: "100%", aspectRatio: "16 / 9", color, ...style }}
    />
  )
}
