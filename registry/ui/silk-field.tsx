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

export interface SilkFieldProps {
  /** A CSS color, including a theme variable such as var(--accent). */
  color?: string
  /** Render 8 to 96 strands. */
  density?: number
  /** Motion multiplier from 0 to 3. Zero freezes the frame. */
  speed?: number
  paused?: boolean
  className?: string
  style?: CSSProperties
}

function clamp(value: number, fallback: number, min: number, max: number) {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback
}

export function SilkField({
  color = "#ff8618",
  density = 48,
  speed = 0.8,
  paused = false,
  className,
  style,
}: SilkFieldProps) {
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
      const { sin, cos, PI, abs } = Math
      const t = phase.current
      const steps = Math.max(24, Math.min(340, Math.round(width / 3)))
      ctx.clearRect(0, 0, width, height)
      ctx.globalCompositeOperation = "lighter"
      ctx.strokeStyle = getComputedStyle(canvas).color

      // u runs along the ribbon, v across it. The sign of spread flips each fold.
      const edge = (u: number, v: number) => {
        const center =
          0.57 -
          0.22 * u +
          0.205 * sin(u * 2 * PI - 0.15 + t * 0.3) +
          0.06 * cos(4 * PI * u + 0.4 + t * 0.36)
        const spread = 0.23 * cos(u * PI * 2.95 + 0.07 + t * 0.26) + 0.02 * sin(u * 13 + t)
        const ripple = 0.06 * sin(u * 12 + v * 1.65 - t * 0.28) + 0.028 * sin(u * 15 + v + t * 0.7)
        return height * (center + v * spread + ripple)
      }

      for (let j = 0; j < count; j++) {
        const v = (2 * j) / (count - 1) - 1
        ctx.beginPath()
        ctx.moveTo(0, edge(0, v))
        for (let i = 1; i <= steps; i++) {
          const u = i / steps
          ctx.lineTo(u * width, edge(u, v))
        }
        ctx.globalAlpha = (0.42 + 0.38 * abs(v) ** 3) * (0.88 + 0.12 * cos(v * 8 + t * 0.7))
        ctx.lineWidth = width < 520 ? 0.57 : 1
        ctx.stroke()
        if (j % 3 === 0) {
          ctx.globalAlpha = 0.045
          ctx.lineWidth = width < 520 ? 3 : 8
          ctx.stroke()
        }
      }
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
  }, [color, density, paused, speed, className, style])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={className}
      style={{ display: "block", width: "100%", aspectRatio: "16 / 9", color, ...style }}
    />
  )
}
