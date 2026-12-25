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

export interface HyperbeamProps {
  /** A CSS color, including a theme variable such as var(--accent). */
  color?: string
  /** Render 8 to 96 ray clusters. */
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

export function Hyperbeam({
  color = "#627aff",
  density = 48,
  speed = 0.8,
  paused = false,
  className,
  style,
}: HyperbeamProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const phase = useRef(0)
  const offset = useRef({ x: 0, y: 0 })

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

    let targetX = 0,
      targetY = 0
    const follow = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      targetX = clamp(event.clientX - box.left, 0, 0, box.width) / (box.width || 1) - 0.5
      targetY = clamp(event.clientY - box.top, 0, 0, box.height) / (box.height || 1) - 0.5
    }
    const center = () => {
      targetX = targetY = 0
    }

    const draw = () => {
      if (!width || !height) return
      const { sin, cos, PI, pow, min, max } = Math
      const t = phase.current
      const unit = min(width, height)
      const x = width * (0.5 + offset.current.x * 0.42 + 0.045 * sin(t * 0.35))
      const y = height * (0.5 + offset.current.y * 0.42 + 0.055 * sin(t * 0.59))
      const radius = unit * 0.117
      const reach = Math.hypot(width, height) * 0.72
      const ink = getComputedStyle(canvas).color
      const noise = (i: number) => {
        const n = sin(i * 13.178) * 43758.54
        return n - Math.floor(n)
      }
      ctx.save()
      ctx.fillStyle = "#04040e"
      ctx.fillRect(0, 0, width, height)
      ctx.translate(x, y)
      ctx.globalCompositeOperation = "lighter"
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, unit * 0.84)
      glow.addColorStop(0, "transparent")
      glow.addColorStop(0.085, "transparent")
      glow.addColorStop(0.15, ink)
      glow.addColorStop(0.26, ink)
      glow.addColorStop(1, "transparent")
      ctx.globalAlpha = 0.32
      ctx.fillStyle = glow
      ctx.fillRect(-x, -y, width, height)

      ctx.lineCap = "round"
      ctx.lineJoin = "round"
      for (let i = 0; i < count * 5; i++) {
        const a = i * 2.39996 + t * 0.027
        const d = (noise(i + 25) + t * 0.062) % 1
        const r = radius * 1.2 + d * d * reach
        const size = max(0.6, unit * (0.001 + d * 0.002))
        ctx.fillStyle = i % 3 ? ink : "#e2ebff"
        ctx.globalAlpha = d * 0.72
        ctx.fillRect(cos(a) * r, sin(a) * r, size, size)
      }
      // Spiral from a slowly precessing aperture. Squared distance makes the
      // foreground travel faster, while tapered heads leave the center clear.
      for (let i = 0; i < count * 6; i++) {
        const a = noise(i + 1) * 2 * PI + t * 0.07
        const seed = noise(i * 47 + 2)
        const z = (noise(i * 127 + 3) + t * (0.24 + 0.19 * seed)) % 1
        const length = 0.065 + 0.33 * seed ** 3
        const bright = 0.35 + 0.65 * pow(cos(a * 2 - t * 0.4), 4)
        const position = (p: number) => {
          const d = Math.max(0, p)
          const r = radius + d * d * reach
          const angle = a + 0.53 * d + 0.065 * sin(a * 3 + t * 0.54 + d * 2)
          return [
            cos(angle) * r * 1.13 + d * d * (width * 0.5 - x),
            sin(angle) * r + d * d * (height * 0.5 - y),
          ] as const
        }
        const start = position(z - length)
        const end = position(z)
        const shade = i % 11 === 0 ? "#c8f6ff" : i % 5 === 0 ? "#ed9aff" : ink
        const streak = ctx.createLinearGradient(...start, ...end)
        streak.addColorStop(0, "transparent")
        streak.addColorStop(0.82, shade)
        streak.addColorStop(1, seed > 0.88 ? "#ffffff" : shade)
        ctx.beginPath()
        ctx.moveTo(...start)
        for (let j = 1; j <= 6; j++) ctx.lineTo(...position(z - length * (1 - j / 6)))
        ctx.strokeStyle = streak
        ctx.globalAlpha = min(1, z * 6) * bright * (0.6 + seed * 0.66)
        ctx.lineWidth = max(0.55, unit * (0.001 + z * z * 0.011) * (0.45 + seed))
        ctx.stroke()
        if (seed > 0.56) {
          for (let layer = 0; layer < 4; layer++) {
            ctx.lineWidth *= 1.98
            ctx.globalAlpha *= layer ? 0.49 : 0.23
            ctx.stroke()
          }
        }
      }
      // Multiple grazing arcs give the aperture a hot edge and a dark center.
      for (let j = 0; j < 32; j++) {
        const a = t * (j % 2 ? 0.5 : -0.35) + j * 2.4
        const r = radius * (1 + 0.09 * sin(j * 3.1 + t * 0.5))
        ctx.beginPath()
        ctx.ellipse(0, 0, r * 1.13, r, 0, a, a + 1.35)
        ctx.strokeStyle = j % 5 ? ink : "#cceafa"
        ctx.lineWidth = max(1, unit * 0.0035)
        ctx.globalAlpha = 0.49
        ctx.stroke()
        ctx.lineWidth = radius * 0.29
        ctx.globalAlpha = 0.075
        ctx.stroke()
      }
      ctx.restore()
    }

    const tick = (now: number) => {
      if (now - last >= 32) {
        if (last) phase.current += Math.min(0.07, (now - last) / 1000) * rate
        offset.current.x += (targetX - offset.current.x) * 0.11
        offset.current.y += (targetY - offset.current.y) * 0.11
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
    canvas.addEventListener("pointermove", follow)
    canvas.addEventListener("pointerleave", center)
    canvas.addEventListener("pointercancel", center)
    size.observe(canvas)
    viewport.observe(canvas)
    motion.addEventListener("change", sync)
    document.addEventListener("visibilitychange", sync)
    resize()
    return () => {
      if (frame !== null) cancelAnimationFrame(frame)
      canvas.removeEventListener("pointermove", follow)
      canvas.removeEventListener("pointerleave", center)
      canvas.removeEventListener("pointercancel", center)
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
