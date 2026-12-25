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

export interface EclipseProps {
  /** A CSS color, including a theme variable such as var(--accent). */
  color?: string
  /** Render 8 to 96 star and reflection clusters. */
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

export function Eclipse({
  color = "#ff7838",
  density = 48,
  speed = 0.8,
  paused = false,
  className,
  style,
}: EclipseProps) {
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
      const { min, max, sin, cos, PI } = Math
      const t = phase.current
      const ink = getComputedStyle(canvas).color
      const unit = min(width, height)
      const x = width * 0.5,
        horizon = height * 0.69
      const r = unit * 0.265,
        y = horizon - r * 1.1
      const seed = (i: number) => {
        const n = sin(i * 19.137) * 8345.36
        return n - Math.floor(n)
      }
      ctx.save()
      ctx.fillStyle = "#070819"
      ctx.fillRect(0, 0, width, height)
      const aura = ctx.createRadialGradient(x, y, r * 0.96, x, y, unit * 0.84)
      aura.addColorStop(0, ink)
      aura.addColorStop(0.08, ink)
      aura.addColorStop(1, "transparent")
      ctx.fillStyle = aura
      ctx.globalAlpha = 0.53
      ctx.fillRect(0, 0, width, horizon)
      ctx.globalCompositeOperation = "lighter"
      for (let i = 0; i < count * 4; i++) {
        ctx.globalAlpha = 0.35 + 0.27 * sin(i * 51 + t * 1.3)
        ctx.fillStyle = i % 4 ? "#fff9e9" : ink
        const size = max(0.65, unit * 0.003 * seed(i * 43))
        ctx.fillRect(seed(i * 11) * width, seed(i * 59) * horizon, size, size)
      }
      const angle = -1.3 + t * 0.23
      const fx = x + cos(angle) * r,
        fy = y + sin(angle) * r
      for (const [scale, alpha, tint] of [
        [0.49, 0.5, ink],
        [0.15, 0.9, ink],
        [0.048, 1, "#ffe7ce"],
      ] as const) {
        const flare = ctx.createRadialGradient(fx, fy, 0, fx, fy, unit * scale)
        flare.addColorStop(0, tint)
        flare.addColorStop(1, "transparent")
        ctx.fillStyle = flare
        ctx.globalAlpha = alpha
        ctx.fillRect(0, 0, width, horizon)
      }
      const rim = ctx.createRadialGradient(x, y, r * 0.99, x, y, r * 1.45)
      rim.addColorStop(0, "#fff1c8")
      rim.addColorStop(0.045, ink)
      rim.addColorStop(0.32, "transparent")
      ctx.fillStyle = rim
      ctx.globalAlpha = 0.85
      ctx.fillRect(0, 0, width, horizon)
      ctx.beginPath()
      ctx.arc(x, y, r, 0, PI * 2)
      ctx.strokeStyle = "#fff6d8"
      ctx.globalAlpha = 1
      ctx.lineWidth = max(0.75, unit * 0.004)
      ctx.stroke()
      ctx.globalCompositeOperation = "source-over"
      ctx.globalAlpha = 1
      const shade = ctx.createLinearGradient(x - r, y - r, x + r, y + r)
      shade.addColorStop(0, "#040411")
      shade.addColorStop(1, "#141022")
      ctx.fillStyle = shade
      ctx.beginPath()
      ctx.arc(x - cos(angle) * r * 0.012, y - sin(angle) * r * 0.012, r * 0.998, 0, PI * 2)
      ctx.fill()

      const haze = ctx.createLinearGradient(0, horizon - unit * 0.16, 0, horizon + unit * 0.32)
      haze.addColorStop(0, "transparent")
      haze.addColorStop(1 / 3, ink)
      haze.addColorStop(1, "transparent")
      ctx.globalAlpha = 0.39
      ctx.fillStyle = haze
      ctx.fillRect(0, 0, width, height)
      ctx.globalCompositeOperation = "lighter"
      ctx.globalAlpha = 0.85
      ctx.fillStyle = ink
      ctx.fillRect(0, horizon, width, max(1, unit * 0.002))
      // Thin distant ripples open into broad glints in the foreground.
      for (let i = 0; i < count * 18; i++) {
        const depth = seed(i * 101)
        const band = horizon + depth ** 2 * (height - horizon)
        const spread = (seed(i * 7) - 0.5) * width
        const offset = sin(i * 1.31 + t * 1.7) * unit * (0.006 + 0.028 * depth)
        const dx = spread + offset
        const core = Math.exp(-((dx / (unit * (0.06 + depth * 0.14))) ** 2))
        const wave = 0.5 + 0.5 * sin(i * 3.2 + t * (1 + seed(i * 31)))
        ctx.globalAlpha = (0.055 + core * 0.77) * (0.24 + wave * 0.74) * (1 - 0.53 * depth)
        ctx.fillStyle = i % 5 === 0 ? "#ffebd6" : ink
        const w = (0.01 + seed(i * 29) * 0.058) * unit * (0.34 + depth + wave * 0.64)
        ctx.fillRect(x + dx - w * 0.5, band, w, max(0.55, unit * (0.001 + depth * 0.0035)))
      }
      ctx.restore()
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
