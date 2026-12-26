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

export interface PolarVeilProps {
  /** A CSS color, including a theme variable such as var(--accent). */
  color?: string
  /** Render 8 to 96 units of curtain detail. */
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

export function PolarVeil({
  color = "#45edb5",
  density = 48,
  speed = 0.8,
  paused = false,
  className,
  style,
}: PolarVeilProps) {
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
      const { sin, cos, max, min, ceil } = Math
      const ink = getComputedStyle(canvas).color
      const t = phase.current
      ctx.save()
      const sky = ctx.createLinearGradient(0, 0, 0, height)
      sky.addColorStop(0, "#03081a")
      sky.addColorStop(0.73, "#0e2041")
      sky.addColorStop(1, "#47325e")
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, width, height)
      const noise = (n: number) => {
        const v = sin(n * 112.159) * 471.51
        return v - Math.floor(v)
      }
      ctx.globalCompositeOperation = "lighter"
      for (let i = 0; i < 5 * count; i++) {
        ctx.globalAlpha = 0.33 + 0.23 * cos(i * 4.27 + t)
        ctx.fillStyle = "#c6eeff"
        const size = max(0.55, min(width, height) * 0.003 * noise(i + 1))
        ctx.fillRect(noise(i * 3) * width, noise(11 * i) * height * 0.85, size, size)
      }
      // Each curtain is made of narrow translucent shafts with a bright, curling hem.
      const n = ceil(min(width, 140 + count * 8))
      const dx = width / n
      for (let j = 0; j < 2; j++) {
        const tint = j === 0 ? "#8b53ff" : ink
        const light = ctx.createLinearGradient(0, -height, 0, height * 0.22)
        light.addColorStop(0, "transparent")
        light.addColorStop(0.5, tint)
        light.addColorStop(0.82, tint)
        light.addColorStop(1, "transparent")
        ctx.fillStyle = light
        for (let i = -8; i < n + 8; i++) {
          const u = i / n
          const v = u + 0.047 * sin(u * 9 + t * 0.48) + 0.012 * sin(u * 22 + t * 0.38)
          const base =
            0.46 +
            0.12 * j +
            0.18 * sin(v * 6 + j * 1.7 + t * 0.44) +
            0.075 * sin(v * 12 + j - t * 0.34) +
            0.035 * cos(v * 21 + t * 0.62)
          const flux =
            0.55 + 0.18 * sin(v * 27 + t * 0.62) + 0.16 * cos(v * 59 - t) + 0.1 * cos(v * 117 + t)
          const power = 0.28 + 0.72 * (0.5 + 0.5 * cos((u - 0.55) * 5 + j + t * 0.36))
          ctx.save()
          ctx.translate(u * width, height * base)
          ctx.transform(
            1,
            0,
            (0.5 - u) * 0.35 - 0.24 + 0.08 * sin(t * 0.41),
            0.4 + flux * 0.49,
            0,
            0,
          )
          ctx.globalAlpha = 0.051 * power
          ctx.fillRect(-dx * 6, -height, dx * 12, height * 1.22)
          ctx.globalAlpha = flux * power * 0.41
          ctx.fillRect(-dx * 0.68, -height, dx * 1.36, height * 1.22)
          ctx.globalAlpha = flux * power * 0.15
          ctx.scale(1, 0.12)
          ctx.fillRect(-dx * 1.8, -height, dx * 3.6, height * 1.22)
          ctx.restore()
        }
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = "source-over"
      for (let j = 0; j < 3; j++) {
        ctx.fillStyle = ["#142440", "#0c162d", "#050d1e"][j]
        ctx.beginPath()
        ctx.moveTo(0, height)
        for (let i = 0; i <= 200; i++) {
          const u = i / 200
          const ridge =
            0.82 +
            0.066 * j +
            0.036 * sin(u * 11 + 3 * j) +
            0.024 * cos(u * 29 + j * 4.6) +
            0.007 * sin(u * 122) +
            noise(i + j) * 0.012
          ctx.lineTo(u * width, height * ridge)
        }
        ctx.lineTo(width, height)
        ctx.fill()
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
